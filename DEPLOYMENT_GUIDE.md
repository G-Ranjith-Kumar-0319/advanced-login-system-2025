# Deployment Guide - Doctor Appointment CMS

This guide covers various deployment strategies for the Doctor Appointment Booking CMS, from local development to production cloud deployment.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Docker Deployment](#docker-deployment)
4. [Kubernetes Deployment](#kubernetes-deployment)
5. [Cloud Deployment](#cloud-deployment)
6. [Environment Configuration](#environment-configuration)
7. [Database Setup](#database-setup)
8. [SSL/TLS Configuration](#ssltls-configuration)
9. [Monitoring & Logging](#monitoring--logging)
10. [Backup & Recovery](#backup--recovery)
11. [Security Considerations](#security-considerations)
12. [Troubleshooting](#troubleshooting)

## 🛠️ Prerequisites

### System Requirements
- **CPU**: 2+ cores
- **RAM**: 4GB+ (8GB+ recommended for production)
- **Storage**: 20GB+ SSD
- **OS**: Linux (Ubuntu 20.04+), macOS, or Windows with WSL2

### Software Requirements
- **Node.js**: 18.0.0+
- **npm**: 8.0.0+
- **MongoDB**: 6.0+
- **Redis**: 6.0+
- **Docker**: 20.10+ (for containerized deployment)
- **Docker Compose**: 2.0+ (for local development)

### Cloud Services (Production)
- **Database**: MongoDB Atlas, AWS DocumentDB, or self-hosted MongoDB
- **Cache**: Redis Cloud, AWS ElastiCache, or self-hosted Redis
- **Storage**: AWS S3, Google Cloud Storage, or Cloudinary
- **Email**: SendGrid, AWS SES, or similar
- **SMS**: Twilio, AWS SNS, or similar
- **Payments**: Stripe, Razorpay, PayPal
- **Video**: Agora.io, Twilio Video, or WebRTC
- **AI**: OpenAI API, Azure Cognitive Services

## 🚀 Local Development Setup

### 1. Clone Repository
```bash
git clone https://github.com/your-username/doctor-appointment-cms.git
cd doctor-appointment-cms
```

### 2. Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Environment Configuration
```bash
# Backend
cp backend/env.example backend/.env
# Edit backend/.env with your configuration

# Frontend
cp frontend/.env.example frontend/.env.local
# Edit frontend/.env.local with your configuration
```

### 4. Start Services
```bash
# Start MongoDB and Redis (using Docker)
docker-compose up -d mongodb redis

# Start Backend
cd backend
npm run dev

# Start Frontend (in new terminal)
cd frontend
npm run dev
```

### 5. Access Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Documentation**: http://localhost:5000/api-docs

## 🐳 Docker Deployment

### 1. Quick Start with Docker Compose
```bash
# Clone repository
git clone https://github.com/your-username/doctor-appointment-cms.git
cd doctor-appointment-cms

# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### 2. Production Docker Compose
```bash
# Use production configuration
docker-compose -f docker-compose.prod.yml up -d

# Scale services
docker-compose up -d --scale backend=3 --scale frontend=2
```

### 3. Custom Docker Build
```bash
# Build backend image
cd backend
docker build -t doctor-appointment-backend:latest .

# Build frontend image
cd ../frontend
docker build -t doctor-appointment-frontend:latest .

# Run containers
docker run -d --name mongodb -p 27017:27017 mongo:7.0
docker run -d --name redis -p 6379:6379 redis:7.2-alpine
docker run -d --name backend -p 5000:5000 --link mongodb --link redis doctor-appointment-backend:latest
docker run -d --name frontend -p 3000:3000 --link backend doctor-appointment-frontend:latest
```

## ☸️ Kubernetes Deployment

### 1. Prerequisites
- Kubernetes cluster (1.20+)
- kubectl configured
- Helm 3.0+ (optional)

### 2. Create Namespace
```bash
kubectl create namespace doctor-appointment
kubectl config set-context --current --namespace=doctor-appointment
```

### 3. Deploy MongoDB
```yaml
# mongodb-deployment.yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: mongodb
spec:
  serviceName: mongodb
  replicas: 1
  selector:
    matchLabels:
      app: mongodb
  template:
    metadata:
      labels:
        app: mongodb
    spec:
      containers:
      - name: mongodb
        image: mongo:7.0
        ports:
        - containerPort: 27017
        env:
        - name: MONGO_INITDB_ROOT_USERNAME
          value: "admin"
        - name: MONGO_INITDB_ROOT_PASSWORD
          valueFrom:
            secretKeyRef:
              name: mongodb-secret
              key: password
        volumeMounts:
        - name: mongodb-storage
          mountPath: /data/db
  volumeClaimTemplates:
  - metadata:
      name: mongodb-storage
    spec:
      accessModes: ["ReadWriteOnce"]
      resources:
        requests:
          storage: 10Gi
---
apiVersion: v1
kind: Service
metadata:
  name: mongodb
spec:
  selector:
    app: mongodb
  ports:
  - port: 27017
    targetPort: 27017
```

### 4. Deploy Redis
```yaml
# redis-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
spec:
  replicas: 1
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
    spec:
      containers:
      - name: redis
        image: redis:7.2-alpine
        ports:
        - containerPort: 6379
        command: ["redis-server", "--appendonly", "yes"]
        volumeMounts:
        - name: redis-storage
          mountPath: /data
      volumes:
      - name: redis-storage
        emptyDir: {}
---
apiVersion: v1
kind: Service
metadata:
  name: redis
spec:
  selector:
    app: redis
  ports:
  - port: 6379
    targetPort: 6379
```

### 5. Deploy Backend
```yaml
# backend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: doctor-appointment-backend:latest
        ports:
        - containerPort: 5000
        env:
        - name: NODE_ENV
          value: "production"
        - name: MONGODB_URI
          value: "mongodb://admin:password@mongodb:27017/doctor_appointment_cms?authSource=admin"
        - name: REDIS_URL
          value: "redis://redis:6379"
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: app-secrets
              key: jwt-secret
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 5000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 5000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: backend
spec:
  selector:
    app: backend
  ports:
  - port: 5000
    targetPort: 5000
  type: ClusterIP
```

### 6. Deploy Frontend
```yaml
# frontend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: frontend
  template:
    metadata:
      labels:
        app: frontend
    spec:
      containers:
      - name: frontend
        image: doctor-appointment-frontend:latest
        ports:
        - containerPort: 3000
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "256Mi"
            cpu: "200m"
---
apiVersion: v1
kind: Service
metadata:
  name: frontend
spec:
  selector:
    app: frontend
  ports:
  - port: 3000
    targetPort: 3000
  type: ClusterIP
```

### 7. Deploy Ingress
```yaml
# ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: doctor-appointment-ingress
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
spec:
  tls:
  - hosts:
    - doctorappointment.com
    - www.doctorappointment.com
    secretName: doctor-appointment-tls
  rules:
  - host: doctorappointment.com
    http:
      paths:
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: backend
            port:
              number: 5000
      - path: /
        pathType: Prefix
        backend:
          service:
            name: frontend
            port:
              number: 3000
```

### 8. Deploy with Helm
```bash
# Create Helm chart
helm create doctor-appointment-cms

# Install with Helm
helm install doctor-appointment-cms ./doctor-appointment-cms \
  --set image.repository=doctor-appointment-backend \
  --set image.tag=latest \
  --set replicaCount=3 \
  --set service.type=ClusterIP \
  --set ingress.enabled=true \
  --set ingress.hosts[0].host=doctorappointment.com \
  --set ingress.hosts[0].paths[0].path=/ \
  --set ingress.tls[0].secretName=doctor-appointment-tls \
  --set ingress.tls[0].hosts[0]=doctorappointment.com
```

## ☁️ Cloud Deployment

### AWS Deployment

#### 1. EKS Cluster Setup
```bash
# Create EKS cluster
eksctl create cluster \
  --name doctor-appointment-cluster \
  --version 1.28 \
  --region us-west-2 \
  --nodegroup-name workers \
  --node-type t3.medium \
  --nodes 3 \
  --nodes-min 1 \
  --nodes-max 5 \
  --managed
```

#### 2. RDS MongoDB Setup
```bash
# Create RDS instance (using DocumentDB for MongoDB compatibility)
aws docdb create-db-cluster \
  --db-cluster-identifier doctor-appointment-db \
  --engine docdb \
  --master-username admin \
  --master-user-password YourPassword123 \
  --vpc-security-group-ids sg-12345678 \
  --db-subnet-group-name default
```

#### 3. ElastiCache Redis Setup
```bash
# Create ElastiCache cluster
aws elasticache create-cache-cluster \
  --cache-cluster-id doctor-appointment-redis \
  --cache-node-type cache.t3.micro \
  --engine redis \
  --num-cache-nodes 1 \
  --vpc-security-group-ids sg-12345678
```

#### 4. S3 Bucket Setup
```bash
# Create S3 bucket for file storage
aws s3 mb s3://doctor-appointment-files
aws s3api put-bucket-cors \
  --bucket doctor-appointment-files \
  --cors-configuration file://cors.json
```

### Google Cloud Platform Deployment

#### 1. GKE Cluster Setup
```bash
# Create GKE cluster
gcloud container clusters create doctor-appointment-cluster \
  --zone us-central1-a \
  --num-nodes 3 \
  --machine-type e2-medium \
  --enable-autoscaling \
  --min-nodes 1 \
  --max-nodes 10
```

#### 2. Cloud SQL Setup
```bash
# Create Cloud SQL instance
gcloud sql instances create doctor-appointment-db \
  --database-version=POSTGRES_13 \
  --tier=db-f1-micro \
  --region=us-central1
```

#### 3. Cloud Storage Setup
```bash
# Create Cloud Storage bucket
gsutil mb gs://doctor-appointment-files
gsutil cors set cors.json gs://doctor-appointment-files
```

### Azure Deployment

#### 1. AKS Cluster Setup
```bash
# Create AKS cluster
az aks create \
  --resource-group doctor-appointment-rg \
  --name doctor-appointment-cluster \
  --node-count 3 \
  --node-vm-size Standard_B2s \
  --enable-addons monitoring \
  --generate-ssh-keys
```

#### 2. Cosmos DB Setup
```bash
# Create Cosmos DB account
az cosmosdb create \
  --name doctor-appointment-cosmos \
  --resource-group doctor-appointment-rg \
  --kind MongoDB \
  --locations regionName="East US" failoverPriority=0 isZoneRedundant=False
```

## ⚙️ Environment Configuration

### Production Environment Variables

#### Backend (.env)
```env
# Server Configuration
NODE_ENV=production
PORT=5000
API_VERSION=v1

# Database Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/doctor_appointment_cms
REDIS_URL=redis://username:password@redis-cluster.cache.amazonaws.com:6379

# JWT Configuration
JWT_SECRET=your-super-secure-jwt-secret-key-256-bits
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-super-secure-refresh-secret-key-256-bits
JWT_REFRESH_EXPIRE=30d

# Email Configuration
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
FROM_EMAIL=noreply@doctorappointment.com
FROM_NAME=Doctor Appointment CMS

# SMS Configuration
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# Payment Configuration
STRIPE_SECRET_KEY=sk_live_your-stripe-secret-key
STRIPE_PUBLISHABLE_KEY=pk_live_your-stripe-publishable-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret

RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret

# File Storage Configuration
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# Video Call Configuration
AGORA_APP_ID=your-agora-app-id
AGORA_APP_CERTIFICATE=your-agora-app-certificate

# AI Configuration
OPENAI_API_KEY=your-openai-api-key

# Security Configuration
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS Configuration
CORS_ORIGIN=https://doctorappointment.com

# Monitoring Configuration
SENTRY_DSN=your-sentry-dsn
NEW_RELIC_LICENSE_KEY=your-newrelic-license-key
```

#### Frontend (.env.production)
```env
VITE_API_BASE_URL=https://api.doctorappointment.com/api/v1
VITE_SOCKET_URL=https://api.doctorappointment.com
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your-stripe-publishable-key
VITE_RAZORPAY_KEY_ID=your-razorpay-key-id
VITE_GOOGLE_ANALYTICS_ID=your-ga-id
VITE_SENTRY_DSN=your-sentry-dsn
```

## 🗄️ Database Setup

### MongoDB Setup

#### 1. Create Database and Collections
```javascript
// mongo-init.js
db = db.getSiblingDB('doctor_appointment_cms');

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["email", "password", "firstName", "lastName", "role"],
      properties: {
        email: {
          bsonType: "string",
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
        },
        role: {
          enum: ["patient", "doctor", "admin", "super_admin"]
        }
      }
    }
  }
});

// Create indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ phone: 1 }, { unique: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ isActive: 1 });

// Create other collections...
db.createCollection('doctors');
db.createCollection('appointments');
db.createCollection('prescriptions');
db.createCollection('payments');
db.createCollection('healthrecords');
db.createCollection('notifications');
db.createCollection('reviews');
db.createCollection('settings');
```

#### 2. Seed Initial Data
```javascript
// seed-data.js
db = db.getSiblingDB('doctor_appointment_cms');

// Insert super admin user
db.users.insertOne({
  email: "admin@doctorappointment.com",
  password: "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/4Qz8K2", // hashed password
  firstName: "Super",
  lastName: "Admin",
  role: "super_admin",
  isActive: true,
  isEmailVerified: true,
  createdAt: new Date(),
  updatedAt: new Date()
});

// Insert system settings
db.settings.insertMany([
  {
    key: "app_name",
    value: "Doctor Appointment CMS",
    type: "string",
    category: "general"
  },
  {
    key: "appointment_duration",
    value: 30,
    type: "number",
    category: "general"
  },
  {
    key: "max_appointments_per_day",
    value: 20,
    type: "number",
    category: "general"
  }
]);
```

### Redis Setup

#### 1. Redis Configuration
```conf
# redis.conf
bind 0.0.0.0
port 6379
timeout 0
tcp-keepalive 300
daemonize no
supervised no
pidfile /var/run/redis_6379.pid
loglevel notice
logfile ""
databases 16
save 900 1
save 300 10
save 60 10000
stop-writes-on-bgsave-error yes
rdbcompression yes
rdbchecksum yes
dbfilename dump.rdb
dir ./
maxmemory 256mb
maxmemory-policy allkeys-lru
appendonly yes
appendfilename "appendonly.aof"
appendfsync everysec
no-appendfsync-on-rewrite no
auto-aof-rewrite-percentage 100
auto-aof-rewrite-min-size 64mb
```

## 🔒 SSL/TLS Configuration

### 1. Let's Encrypt with Certbot
```bash
# Install Certbot
sudo apt-get update
sudo apt-get install certbot python3-certbot-nginx

# Generate certificate
sudo certbot --nginx -d doctorappointment.com -d www.doctorappointment.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### 2. Nginx SSL Configuration
```nginx
# nginx-ssl.conf
server {
    listen 443 ssl http2;
    server_name doctorappointment.com www.doctorappointment.com;
    
    ssl_certificate /etc/letsencrypt/live/doctorappointment.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/doctorappointment.com/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    # HSTS
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    
    location / {
        proxy_pass http://frontend:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /api/ {
        proxy_pass http://backend:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name doctorappointment.com www.doctorappointment.com;
    return 301 https://$server_name$request_uri;
}
```

## 📊 Monitoring & Logging

### 1. Prometheus Configuration
```yaml
# prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "rules/*.yml"

scrape_configs:
  - job_name: 'doctor-appointment-backend'
    static_configs:
      - targets: ['backend:5000']
    metrics_path: '/metrics'
    scrape_interval: 5s

  - job_name: 'doctor-appointment-frontend'
    static_configs:
      - targets: ['frontend:3000']
    metrics_path: '/metrics'
    scrape_interval: 5s

  - job_name: 'mongodb'
    static_configs:
      - targets: ['mongodb:27017']

  - job_name: 'redis'
    static_configs:
      - targets: ['redis:6379']
```

### 2. Grafana Dashboard
```json
{
  "dashboard": {
    "title": "Doctor Appointment CMS",
    "panels": [
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])",
            "legendFormat": "{{method}} {{endpoint}}"
          }
        ]
      },
      {
        "title": "Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))",
            "legendFormat": "95th percentile"
          }
        ]
      },
      {
        "title": "Error Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total{status=~\"5..\"}[5m])",
            "legendFormat": "5xx errors"
          }
        ]
      }
    ]
  }
}
```

### 3. ELK Stack Configuration
```yaml
# logstash.conf
input {
  beats {
    port => 5044
  }
}

filter {
  if [fields][service] == "doctor-appointment-backend" {
    grok {
      match => { "message" => "%{TIMESTAMP_ISO8601:timestamp} %{LOGLEVEL:level} %{GREEDYDATA:message}" }
    }
  }
}

output {
  elasticsearch {
    hosts => ["elasticsearch:9200"]
    index => "doctor-appointment-%{+YYYY.MM.dd}"
  }
}
```

## 💾 Backup & Recovery

### 1. MongoDB Backup
```bash
# Create backup
mongodump --uri="mongodb://admin:password@localhost:27017/doctor_appointment_cms" --out=/backup/mongodb/$(date +%Y%m%d)

# Restore backup
mongorestore --uri="mongodb://admin:password@localhost:27017/doctor_appointment_cms" /backup/mongodb/20240101

# Automated backup script
#!/bin/bash
BACKUP_DIR="/backup/mongodb"
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --uri="$MONGODB_URI" --out="$BACKUP_DIR/$DATE"
tar -czf "$BACKUP_DIR/$DATE.tar.gz" "$BACKUP_DIR/$DATE"
rm -rf "$BACKUP_DIR/$DATE"
# Upload to S3
aws s3 cp "$BACKUP_DIR/$DATE.tar.gz" s3://doctor-appointment-backups/
```

### 2. Redis Backup
```bash
# Create backup
redis-cli --rdb /backup/redis/dump.rdb

# Restore backup
redis-cli --pipe < /backup/redis/dump.rdb
```

### 3. Application Backup
```bash
# Backup application files
tar -czf /backup/app/doctor-appointment-$(date +%Y%m%d).tar.gz /app/doctor-appointment-cms

# Backup environment files
cp /app/doctor-appointment-cms/backend/.env /backup/env/backend.env.$(date +%Y%m%d)
cp /app/doctor-appointment-cms/frontend/.env.local /backup/env/frontend.env.$(date +%Y%m%d)
```

## 🔐 Security Considerations

### 1. Network Security
- Use VPC/Private networks
- Configure security groups/firewalls
- Enable DDoS protection
- Use WAF (Web Application Firewall)

### 2. Application Security
- Enable HTTPS everywhere
- Implement rate limiting
- Use secure headers
- Regular security updates
- Input validation and sanitization
- SQL injection prevention
- XSS protection

### 3. Data Security
- Encrypt data at rest
- Encrypt data in transit
- Regular security audits
- Access logging
- Data anonymization for analytics

### 4. Infrastructure Security
- Regular OS updates
- Container security scanning
- Secrets management
- Network segmentation
- Monitoring and alerting

## 🐛 Troubleshooting

### Common Issues

#### 1. Database Connection Issues
```bash
# Check MongoDB connection
mongo --host localhost --port 27017 --username admin --password password

# Check Redis connection
redis-cli -h localhost -p 6379 ping
```

#### 2. Application Issues
```bash
# Check application logs
docker-compose logs backend
docker-compose logs frontend

# Check container status
docker-compose ps

# Restart services
docker-compose restart backend
docker-compose restart frontend
```

#### 3. Performance Issues
```bash
# Check resource usage
docker stats

# Check database performance
db.appointments.explain().find({status: "scheduled"})

# Check Redis memory usage
redis-cli info memory
```

#### 4. SSL Certificate Issues
```bash
# Check certificate validity
openssl x509 -in /etc/letsencrypt/live/doctorappointment.com/fullchain.pem -text -noout

# Renew certificate
certbot renew --dry-run
```

### Health Checks

#### 1. Application Health
```bash
# Backend health check
curl -f http://localhost:5000/health

# Frontend health check
curl -f http://localhost:3000/health
```

#### 2. Database Health
```bash
# MongoDB health
mongo --eval "db.adminCommand('ping')"

# Redis health
redis-cli ping
```

#### 3. Service Health
```bash
# Check all services
docker-compose ps
kubectl get pods
kubectl get services
```

## 📞 Support

For deployment issues or questions:
- **Documentation**: [Project Wiki](https://github.com/your-username/doctor-appointment-cms/wiki)
- **Issues**: [GitHub Issues](https://github.com/your-username/doctor-appointment-cms/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/doctor-appointment-cms/discussions)
- **Email**: support@doctorappointment.com

---

**Happy Deploying! 🚀**

*This deployment guide covers the most common deployment scenarios. For specific cloud provider configurations or advanced setups, please refer to the respective documentation or contact our support team.*
