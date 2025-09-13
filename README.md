# Doctor Appointment Booking CMS - MERN Stack

A comprehensive, full-stack Doctor Appointment Booking System built with the MERN stack (MongoDB, Express.js, React.js, Node.js) featuring advanced healthcare management capabilities, real-time communication, AI-powered chatbot, and multi-role authentication.

## 🚀 Features

### 🔐 Multi-Role Authentication System
- **Patient**: Book appointments, manage health records, make payments
- **Doctor**: Manage schedule, handle patients, generate prescriptions
- **Admin**: System management, user oversight, analytics
- **Super Admin**: Full system control and configuration

### 👨‍⚕️ Doctor Features
- **Schedule Management**: Flexible availability settings with recurring patterns
- **Telemedicine**: Integrated video calling with Agora.io/WebRTC
- **E-Prescriptions**: Digital prescription generation and management
- **Patient History**: Comprehensive patient medical records access
- **Revenue Dashboard**: Analytics and financial tracking
- **Availability Management**: Real-time slot management

### 👤 Patient Features
- **Smart Booking**: Search by specialization, location, or availability
- **Digital Wallet**: Integrated payments (Stripe, Razorpay, PayPal)
- **Health Profile**: Comprehensive medical history management
- **Prescription Downloads**: PDF generation and download
- **Multi-channel Reminders**: Email, SMS, WhatsApp notifications
- **Review System**: Rate and review doctors

### 🛠️ Admin CMS
- **Role-based Access Control (RBAC)**: Granular permission management
- **Analytics Dashboard**: Comprehensive system insights
- **Fraud Prevention**: Advanced security measures
- **Multi-language Support**: Internationalization ready
- **Multi-currency Support**: Global payment processing
- **Content Management**: Blog, FAQ, and content management

### 🤖 AI-Powered Features
- **Smart Chatbot**: Patient triage and FAQ assistance
- **Symptom Analysis**: AI-powered preliminary diagnosis
- **Appointment Recommendations**: Intelligent scheduling suggestions

### 🔒 Security & Compliance
- **HIPAA/GDPR Compliant**: Healthcare data protection
- **JWT/OAuth2 Authentication**: Secure token-based auth
- **Data Encryption**: End-to-end encryption
- **Audit Logging**: Comprehensive activity tracking
- **Rate Limiting**: DDoS protection

## 🏗️ Architecture

### Backend (Node.js + Express.js)
```
backend/
├── src/
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Utility functions
│   └── config/          # Configuration files
├── tests/               # Test files
└── docker/              # Docker configuration
```

### Frontend (React.js + TypeScript)
```
frontend/
├── src/
│   ├── components/      # Reusable components
│   ├── pages/           # Page components
│   ├── hooks/           # Custom React hooks
│   ├── services/        # API services
│   ├── store/           # Redux store
│   ├── utils/           # Utility functions
│   └── types/           # TypeScript types
├── public/              # Static assets
└── tests/               # Test files
```

### Database Schema
- **Users**: Multi-role user management
- **Doctors**: Specialized doctor profiles
- **Appointments**: Booking and scheduling
- **Prescriptions**: Digital prescription management
- **Payments**: Transaction processing
- **Health Records**: Patient medical history
- **Notifications**: Multi-channel messaging
- **Reviews**: Rating and feedback system

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js with TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT + OAuth2
- **Caching**: Redis
- **File Storage**: AWS S3 / Cloudinary
- **Email**: SendGrid / Nodemailer
- **SMS**: Twilio
- **Payments**: Stripe, Razorpay, PayPal
- **Video Calls**: Agora.io / WebRTC
- **AI**: OpenAI GPT-4
- **Real-time**: Socket.io

### Frontend
- **Framework**: React 18 with TypeScript
- **Styling**: TailwindCSS + Headless UI
- **State Management**: Redux Toolkit
- **Data Fetching**: React Query
- **Routing**: React Router v6
- **Animations**: Framer Motion
- **Forms**: React Hook Form + Yup
- **Charts**: Recharts + Chart.js
- **Real-time**: Socket.io Client

### DevOps & Deployment
- **Containerization**: Docker + Docker Compose
- **Orchestration**: Kubernetes
- **CI/CD**: GitHub Actions
- **Cloud**: AWS / Google Cloud Platform
- **Monitoring**: New Relic / DataDog
- **Logging**: Winston + ELK Stack

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm 8+
- MongoDB 6+
- Redis 6+
- Git

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-username/doctor-appointment-cms.git
cd doctor-appointment-cms
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

4. **Environment Setup**
```bash
# Backend
cp backend/env.example backend/.env
# Edit backend/.env with your configuration

# Frontend
cp frontend/.env.example frontend/.env.local
# Edit frontend/.env.local with your configuration
```

5. **Start the development servers**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

6. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Documentation: http://localhost:5000/api-docs

## 📊 Database Setup

### MongoDB Collections
The system uses the following main collections:

1. **Users** - User accounts and profiles
2. **Doctors** - Doctor profiles and specializations
3. **Appointments** - Booking records
4. **Schedules** - Doctor availability
5. **Prescriptions** - E-prescription records
6. **Payments** - Transaction history
7. **HealthRecords** - Patient medical history
8. **Notifications** - System notifications
9. **Reviews** - Doctor ratings and reviews
10. **Settings** - System configuration

### Indexes for Performance
- Email and phone uniqueness
- Geospatial queries for location-based search
- Compound indexes for complex queries
- Text indexes for search functionality

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
# Server
NODE_ENV=development
PORT=5000
API_VERSION=v1

# Database
MONGODB_URI=mongodb://localhost:27017/doctor-appointment-cms
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRE=30d

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Payments
STRIPE_SECRET_KEY=sk_test_your-stripe-key
RAZORPAY_KEY_ID=your-razorpay-key
RAZORPAY_KEY_SECRET=your-razorpay-secret

# AI
OPENAI_API_KEY=your-openai-key

# Video Calls
AGORA_APP_ID=your-agora-app-id
AGORA_APP_CERTIFICATE=your-agora-certificate
```

#### Frontend (.env.local)
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_SOCKET_URL=http://localhost:5000
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-key
VITE_RAZORPAY_KEY_ID=your-razorpay-key
```

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm run test              # Run all tests
npm run test:watch        # Watch mode
npm run test:coverage     # Coverage report
```

### Frontend Testing
```bash
cd frontend
npm run test              # Unit tests
npm run test:ui           # Test UI
npm run test:e2e          # E2E tests
```

### Test Coverage
- Backend: Jest + Supertest
- Frontend: Vitest + React Testing Library
- E2E: Cypress
- API: Postman/Newman

## 🚀 Deployment

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d

# Production build
docker-compose -f docker-compose.prod.yml up -d
```

### Kubernetes Deployment
```bash
# Apply Kubernetes manifests
kubectl apply -f k8s/

# Check deployment status
kubectl get pods
kubectl get services
```

### Cloud Deployment
- **AWS**: EKS + RDS + ElastiCache
- **GCP**: GKE + Cloud SQL + Memorystore
- **Azure**: AKS + Cosmos DB + Redis Cache

## 📱 Mobile Support

### Progressive Web App (PWA)
- Offline functionality
- Push notifications
- App-like experience
- Installable on devices

### Responsive Design
- Mobile-first approach
- Breakpoints: 320px, 768px, 1024px+
- Touch-friendly interfaces
- Optimized for all devices

## 🔒 Security Features

### Authentication & Authorization
- JWT token-based authentication
- Role-based access control (RBAC)
- Multi-factor authentication support
- OAuth2 integration (Google, Facebook)

### Data Protection
- HIPAA compliance for medical data
- GDPR compliance for EU users
- Data encryption at rest and in transit
- Secure API endpoints
- Input validation and sanitization

### Security Headers
- Content Security Policy (CSP)
- X-Frame-Options
- X-XSS-Protection
- Strict-Transport-Security

## 📈 Performance Optimization

### Backend Optimization
- Database indexing and query optimization
- Redis caching strategies
- Load balancing
- CDN integration
- Connection pooling

### Frontend Optimization
- Code splitting and lazy loading
- Image optimization
- Bundle optimization
- Caching strategies
- Performance monitoring

## 🌐 Internationalization

### Multi-language Support
- English (default)
- Spanish
- French
- German
- Hindi
- Arabic

### Multi-currency Support
- USD (default)
- EUR
- GBP
- INR
- AED

## 📊 Analytics & Monitoring

### Built-in Analytics
- User engagement metrics
- Appointment booking patterns
- Revenue analytics
- System performance metrics

### Monitoring Tools
- Application performance monitoring
- Error tracking with Sentry
- Log aggregation with ELK Stack
- Uptime monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write comprehensive tests
- Update documentation
- Follow conventional commits
- Ensure code quality with ESLint/Prettier

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Documentation
- [API Documentation](docs/API.md)
- [Database Schema](docs/DATABASE.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Contributing Guide](docs/CONTRIBUTING.md)

### Community
- GitHub Issues: [Report bugs or request features](https://github.com/your-username/doctor-appointment-cms/issues)
- Discussions: [Community discussions](https://github.com/your-username/doctor-appointment-cms/discussions)
- Email: support@doctorappointment.com

### Professional Support
For enterprise support, custom development, or consulting services, please contact us at enterprise@doctorappointment.com.

## 🙏 Acknowledgments

- Healthcare professionals who provided domain expertise
- Open source community for amazing tools and libraries
- Contributors who helped build this project
- Beta testers who provided valuable feedback

## 📈 Roadmap

### Version 2.0 (Q2 2024)
- [ ] Mobile app (React Native)
- [ ] Advanced AI features
- [ ] Telemedicine enhancements
- [ ] Blockchain integration
- [ ] IoT device integration

### Version 2.1 (Q3 2024)
- [ ] Multi-tenant architecture
- [ ] Advanced analytics
- [ ] Machine learning insights
- [ ] Voice integration
- [ ] AR/VR support

---

**Built with ❤️ for the healthcare community**

*This project aims to revolutionize healthcare appointment management by providing a comprehensive, secure, and user-friendly platform that benefits patients, doctors, and healthcare administrators alike.*
