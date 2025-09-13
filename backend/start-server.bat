@echo off
set NODE_ENV=development
set PORT=5000
set MONGODB_URI=mongodb://localhost:27017/doctor-appointment-cms
set JWT_SECRET=your-super-secret-jwt-key-here-change-this-in-production
set JWT_REFRESH_SECRET=your-super-secret-refresh-key-here-change-this-in-production
set REDIS_ENABLED=false
set REDIS_HOST=localhost
set REDIS_PORT=6379
set CORS_ORIGIN=http://192.168.0.101:3000,http://localhost:3000,http://127.0.0.1:3000
set FRONTEND_URL=http://localhost:3000
set BCRYPT_ROUNDS=12
set RATE_LIMIT_WINDOW_MS=900000
set RATE_LIMIT_MAX_REQUESTS=100
set LOG_LEVEL=info

echo Starting Doctor Appointment CMS Backend Server...
echo Environment: %NODE_ENV%
echo Port: %PORT%
echo MongoDB: %MONGODB_URI%
echo.

npx ts-node src/server.ts
