# API Design - Doctor Appointment CMS

## 🔗 Base URL
```
Production: https://api.doctorappointment.com/v1
Development: http://localhost:5000/api/v1
```

## 🔐 Authentication Endpoints

### POST /auth/register
Register a new user
```json
{
  "email": "patient@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "role": "patient",
  "dateOfBirth": "1990-01-01",
  "gender": "male"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user_id",
      "email": "patient@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "patient"
    },
    "tokens": {
      "accessToken": "jwt_token",
      "refreshToken": "refresh_token"
    }
  }
}
```

### POST /auth/login
User login
```json
{
  "email": "patient@example.com",
  "password": "SecurePass123!"
}
```

### POST /auth/refresh
Refresh access token
```json
{
  "refreshToken": "refresh_token"
}
```

### POST /auth/logout
Logout user
```json
{
  "refreshToken": "refresh_token"
}
```

### POST /auth/forgot-password
Request password reset
```json
{
  "email": "patient@example.com"
}
```

### POST /auth/reset-password
Reset password with token
```json
{
  "token": "reset_token",
  "newPassword": "NewSecurePass123!"
}
```

## 👤 User Management Endpoints

### GET /users/profile
Get current user profile
**Headers:** `Authorization: Bearer <token>`

### PUT /users/profile
Update user profile
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001"
  }
}
```

### POST /users/upload-avatar
Upload profile image
**Content-Type:** `multipart/form-data`

### GET /users/health-profile
Get patient health profile
**Role:** Patient only

### PUT /users/health-profile
Update health profile
```json
{
  "bloodType": "O+",
  "allergies": ["Penicillin", "Shellfish"],
  "medications": ["Metformin"],
  "medicalConditions": ["Diabetes"],
  "emergencyContact": {
    "name": "Jane Doe",
    "phone": "+1234567891",
    "relationship": "Spouse"
  }
}
```

## 👨‍⚕️ Doctor Management Endpoints

### GET /doctors
Get list of doctors with filters
**Query Parameters:**
- `specialization`: Filter by specialization
- `location`: Filter by location (lat, lng, radius)
- `availability`: Filter by availability date
- `rating`: Minimum rating
- `consultationType`: in-person, video, phone
- `page`: Page number
- `limit`: Results per page

**Response:**
```json
{
  "success": true,
  "data": {
    "doctors": [
      {
        "id": "doctor_id",
        "firstName": "Dr. Jane",
        "lastName": "Smith",
        "specialization": ["Cardiology", "Internal Medicine"],
        "rating": 4.8,
        "consultationFee": 150,
        "availability": "2024-01-15",
        "profileImage": "image_url"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 10,
      "totalResults": 100
    }
  }
}
```

### GET /doctors/:id
Get doctor details
**Response:**
```json
{
  "success": true,
  "data": {
    "id": "doctor_id",
    "firstName": "Dr. Jane",
    "lastName": "Smith",
    "specialization": ["Cardiology"],
    "experience": 10,
    "education": [
      {
        "degree": "MD",
        "institution": "Harvard Medical School",
        "year": 2014
      }
    ],
    "rating": {
      "average": 4.8,
      "count": 150
    },
    "consultationFee": 150,
    "availability": {
      "workingDays": [1, 2, 3, 4, 5],
      "workingHours": {
        "start": "09:00",
        "end": "17:00"
      }
    },
    "reviews": [
      {
        "rating": 5,
        "comment": "Excellent doctor!",
        "patientName": "John D.",
        "date": "2024-01-10"
      }
    ]
  }
}
```

### POST /doctors/register
Register as a doctor
**Role:** Doctor only
```json
{
  "licenseNumber": "MD123456",
  "specialization": ["Cardiology"],
  "experience": 10,
  "education": [
    {
      "degree": "MD",
      "institution": "Harvard Medical School",
      "year": 2014
    }
  ],
  "consultationFee": 150,
  "bio": "Experienced cardiologist...",
  "languages": ["English", "Spanish"]
}
```

### PUT /doctors/schedule
Update doctor schedule
**Role:** Doctor only
```json
{
  "workingDays": [1, 2, 3, 4, 5],
  "workingHours": {
    "start": "09:00",
    "end": "17:00"
  },
  "timeSlots": [
    {
      "dayOfWeek": 1,
      "startTime": "09:00",
      "endTime": "17:00",
      "isAvailable": true
    }
  ],
  "breakTime": [
    {
      "start": "12:00",
      "end": "13:00"
    }
  ]
}
```

### GET /doctors/availability/:id
Get doctor availability for specific date range
**Query Parameters:**
- `startDate`: Start date (YYYY-MM-DD)
- `endDate`: End date (YYYY-MM-DD)

## 📅 Appointment Management Endpoints

### POST /appointments
Book an appointment
**Role:** Patient only
```json
{
  "doctorId": "doctor_id",
  "appointmentDate": "2024-01-15",
  "appointmentTime": "10:00",
  "consultationType": "in-person",
  "reason": "Regular checkup",
  "symptoms": ["chest pain", "shortness of breath"]
}
```

### GET /appointments
Get user's appointments
**Query Parameters:**
- `status`: Filter by status
- `date`: Filter by date
- `page`: Page number
- `limit`: Results per page

### GET /appointments/:id
Get appointment details

### PUT /appointments/:id/cancel
Cancel appointment
```json
{
  "reason": "Schedule conflict"
}
```

### PUT /appointments/:id/reschedule
Reschedule appointment
```json
{
  "newDate": "2024-01-16",
  "newTime": "11:00"
}
```

### GET /appointments/available-slots
Get available time slots for a doctor
**Query Parameters:**
- `doctorId`: Doctor ID
- `date`: Date (YYYY-MM-DD)
- `consultationType`: in-person, video, phone

## 💊 Prescription Management Endpoints

### POST /prescriptions
Create prescription
**Role:** Doctor only
```json
{
  "appointmentId": "appointment_id",
  "medications": [
    {
      "name": "Metformin",
      "dosage": "500mg",
      "frequency": "Twice daily",
      "duration": "30 days",
      "instructions": "Take with food"
    }
  ],
  "diagnosis": "Type 2 Diabetes",
  "notes": "Continue current treatment",
  "followUpInstructions": "Follow up in 3 months"
}
```

### GET /prescriptions
Get user's prescriptions
**Role:** Patient only

### GET /prescriptions/:id
Get prescription details

### GET /prescriptions/:id/download
Download prescription PDF

## 💳 Payment Management Endpoints

### POST /payments/create-intent
Create payment intent
```json
{
  "appointmentId": "appointment_id",
  "amount": 150,
  "currency": "USD",
  "paymentMethod": "stripe"
}
```

### POST /payments/confirm
Confirm payment
```json
{
  "paymentIntentId": "pi_1234567890",
  "appointmentId": "appointment_id"
}
```

### GET /payments/history
Get payment history

### POST /payments/refund
Process refund
**Role:** Admin only
```json
{
  "paymentId": "payment_id",
  "amount": 150,
  "reason": "Patient cancellation"
}
```

## 🏥 Health Records Endpoints

### POST /health-records
Add health record
**Role:** Doctor only
```json
{
  "patientId": "patient_id",
  "recordType": "vital",
  "title": "Blood Pressure Reading",
  "description": "Routine checkup",
  "value": "120/80",
  "unit": "mmHg",
  "date": "2024-01-15"
}
```

### GET /health-records
Get patient health records
**Role:** Patient/Doctor

### PUT /health-records/:id
Update health record
**Role:** Doctor only

### DELETE /health-records/:id
Delete health record
**Role:** Doctor only

## ⭐ Review Management Endpoints

### POST /reviews
Submit review
**Role:** Patient only
```json
{
  "doctorId": "doctor_id",
  "appointmentId": "appointment_id",
  "rating": 5,
  "comment": "Excellent service!",
  "aspects": {
    "punctuality": 5,
    "communication": 5,
    "treatment": 5,
    "facility": 4
  }
}
```

### GET /reviews/doctor/:id
Get doctor reviews

### PUT /reviews/:id
Update review
**Role:** Patient only

## 🔔 Notification Endpoints

### GET /notifications
Get user notifications
**Query Parameters:**
- `isRead`: Filter by read status
- `type`: Filter by notification type

### PUT /notifications/:id/read
Mark notification as read

### PUT /notifications/mark-all-read
Mark all notifications as read

### POST /notifications/preferences
Update notification preferences
```json
{
  "email": true,
  "sms": false,
  "push": true,
  "appointmentReminders": true,
  "paymentAlerts": true,
  "prescriptionReady": true
}
```

## 🤖 AI Chatbot Endpoints

### POST /chat/sessions
Start new chat session
```json
{
  "message": "I need help booking an appointment",
  "category": "appointment"
}
```

### POST /chat/sessions/:id/messages
Send message to chat session
```json
{
  "message": "I have chest pain, who should I see?",
  "metadata": {
    "symptoms": ["chest pain"],
    "urgency": "high"
  }
}
```

### GET /chat/sessions/:id
Get chat session history

### PUT /chat/sessions/:id/escalate
Escalate chat to human support
**Role:** Patient only

## 👑 Admin Management Endpoints

### GET /admin/dashboard
Get admin dashboard data
**Role:** Admin/Super Admin

### GET /admin/users
Get all users with filters
**Role:** Admin/Super Admin
**Query Parameters:**
- `role`: Filter by role
- `status`: Filter by status
- `page`: Page number
- `limit`: Results per page

### PUT /admin/users/:id/status
Update user status
**Role:** Admin/Super Admin
```json
{
  "isActive": true,
  "reason": "Account verified"
}
```

### GET /admin/doctors/pending
Get pending doctor verifications
**Role:** Admin/Super Admin

### PUT /admin/doctors/:id/verify
Verify doctor
**Role:** Admin/Super Admin
```json
{
  "isVerified": true,
  "notes": "All documents verified"
}
```

### GET /admin/analytics
Get system analytics
**Role:** Admin/Super Admin
**Query Parameters:**
- `period`: daily, weekly, monthly, yearly
- `startDate`: Start date
- `endDate`: End date

### GET /admin/reports
Generate reports
**Role:** Admin/Super Admin
**Query Parameters:**
- `type`: appointments, payments, users
- `format`: pdf, csv, excel

## 🔧 System Settings Endpoints

### GET /settings
Get system settings
**Role:** Admin/Super Admin

### PUT /settings
Update system settings
**Role:** Super Admin
```json
{
  "key": "appointment_duration",
  "value": 30,
  "type": "number"
}
```

### GET /settings/public
Get public settings

## 📊 Analytics Endpoints

### GET /analytics/doctor/:id
Get doctor analytics
**Role:** Doctor/Admin

### GET /analytics/appointments
Get appointment analytics
**Role:** Admin

### GET /analytics/revenue
Get revenue analytics
**Role:** Admin

## 🔍 Search Endpoints

### GET /search/doctors
Search doctors
**Query Parameters:**
- `q`: Search query
- `specialization`: Filter by specialization
- `location`: Location filter
- `availability`: Availability filter

### GET /search/symptoms
Search symptoms for triage
**Query Parameters:**
- `q`: Symptom query

## 📱 Mobile App Specific Endpoints

### POST /mobile/register-device
Register device for push notifications
```json
{
  "deviceToken": "device_token",
  "platform": "ios",
  "appVersion": "1.0.0"
}
```

### POST /mobile/update-location
Update user location
```json
{
  "latitude": 40.7128,
  "longitude": -74.0060,
  "accuracy": 10
}
```

## 🔒 Security Headers

All API responses include security headers:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Strict-Transport-Security: max-age=31536000`

## 📝 Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "email",
        "message": "Email is required"
      }
    ]
  },
  "timestamp": "2024-01-15T10:30:00Z",
  "requestId": "req_123456789"
}
```

## 🚀 Rate Limiting

- **General API**: 100 requests per minute per IP
- **Authentication**: 5 attempts per minute per IP
- **File Upload**: 10 requests per minute per user
- **Search**: 50 requests per minute per user

## 📊 Response Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Validation Error
- `429` - Rate Limited
- `500` - Internal Server Error
