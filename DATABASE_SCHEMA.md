# Database Schema Design - Doctor Appointment CMS

## 🗄️ MongoDB Collections & Schemas

### 1. Users Collection
```javascript
{
  _id: ObjectId,
  email: String (unique, required),
  password: String (hashed, required),
  firstName: String (required),
  lastName: String (required),
  phone: String (required),
  dateOfBirth: Date,
  gender: String (enum: ['male', 'female', 'other']),
  role: String (enum: ['patient', 'doctor', 'admin', 'super_admin'], required),
  isActive: Boolean (default: true),
  isEmailVerified: Boolean (default: false),
  isPhoneVerified: Boolean (default: false),
  profileImage: String (URL),
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  preferences: {
    language: String (default: 'en'),
    currency: String (default: 'USD'),
    timezone: String,
    notifications: {
      email: Boolean (default: true),
      sms: Boolean (default: true),
      push: Boolean (default: true)
    }
  },
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  createdAt: Date (default: Date.now),
  updatedAt: Date (default: Date.now),
  lastLogin: Date,
  refreshTokens: [String]
}
```

### 2. Doctors Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'Users', required),
  licenseNumber: String (unique, required),
  specialization: [String] (required),
  subSpecialization: [String],
  experience: Number (years),
  education: [{
    degree: String,
    institution: String,
    year: Number
  }],
  certifications: [{
    name: String,
    issuer: String,
    date: Date,
    expiryDate: Date
  }],
  languages: [String],
  consultationFee: Number (required),
  followUpFee: Number,
  emergencyFee: Number,
  bio: String,
  achievements: [String],
  hospitalAffiliations: [{
    hospitalId: ObjectId (ref: 'Hospitals'),
    position: String,
    startDate: Date,
    endDate: Date,
    isCurrent: Boolean
  }],
  availability: {
    timeSlots: [{
      dayOfWeek: Number (0-6),
      startTime: String,
      endTime: String,
      isAvailable: Boolean
    }],
    workingDays: [Number] (0-6),
    workingHours: {
      start: String,
      end: String
    },
    breakTime: [{
      start: String,
      end: String
    }]
  },
  rating: {
    average: Number (default: 0),
    count: Number (default: 0)
  },
  isVerified: Boolean (default: false),
  isAvailable: Boolean (default: true),
  consultationTypes: [String] (enum: ['in-person', 'video', 'phone']),
  maxPatientsPerDay: Number (default: 20),
  createdAt: Date,
  updatedAt: Date
}
```

### 3. Appointments Collection
```javascript
{
  _id: ObjectId,
  patientId: ObjectId (ref: 'Users', required),
  doctorId: ObjectId (ref: 'Doctors', required),
  appointmentDate: Date (required),
  appointmentTime: String (required),
  duration: Number (minutes, default: 30),
  status: String (enum: ['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'], default: 'scheduled'),
  consultationType: String (enum: ['in-person', 'video', 'phone'], required),
  reason: String,
  symptoms: [String],
  notes: String,
  diagnosis: String,
  prescription: ObjectId (ref: 'Prescriptions'),
  followUpRequired: Boolean (default: false),
  followUpDate: Date,
  paymentStatus: String (enum: ['pending', 'paid', 'refunded', 'failed'], default: 'pending'),
  paymentId: ObjectId (ref: 'Payments'),
  meetingLink: String (for video consultations),
  location: {
    type: String (enum: ['clinic', 'hospital', 'online']),
    address: String,
    room: String
  },
  reminders: [{
    type: String (enum: ['email', 'sms', 'push']),
    sentAt: Date,
    status: String (enum: ['sent', 'delivered', 'failed'])
  }],
  cancellationReason: String,
  cancelledBy: ObjectId (ref: 'Users'),
  cancelledAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### 4. Schedules Collection
```javascript
{
  _id: ObjectId,
  doctorId: ObjectId (ref: 'Doctors', required),
  date: Date (required),
  timeSlots: [{
    startTime: String (required),
    endTime: String (required),
    isAvailable: Boolean (default: true),
    appointmentId: ObjectId (ref: 'Appointments'),
    isBlocked: Boolean (default: false),
    blockReason: String
  }],
  isWorkingDay: Boolean (default: true),
  totalSlots: Number,
  availableSlots: Number,
  bookedSlots: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### 5. Prescriptions Collection
```javascript
{
  _id: ObjectId,
  appointmentId: ObjectId (ref: 'Appointments', required),
  patientId: ObjectId (ref: 'Users', required),
  doctorId: ObjectId (ref: 'Doctors', required),
  medications: [{
    name: String (required),
    dosage: String (required),
    frequency: String (required),
    duration: String (required),
    instructions: String,
    quantity: Number
  }],
  diagnosis: String,
  symptoms: [String],
  notes: String,
  followUpInstructions: String,
  followUpDate: Date,
  isActive: Boolean (default: true),
  issuedDate: Date (default: Date.now),
  validUntil: Date,
  digitalSignature: String,
  qrCode: String,
  createdAt: Date,
  updatedAt: Date
}
```

### 6. Payments Collection
```javascript
{
  _id: ObjectId,
  appointmentId: ObjectId (ref: 'Appointments', required),
  patientId: ObjectId (ref: 'Users', required),
  doctorId: ObjectId (ref: 'Doctors', required),
  amount: Number (required),
  currency: String (default: 'USD'),
  paymentMethod: String (enum: ['stripe', 'razorpay', 'paypal', 'wallet']),
  paymentStatus: String (enum: ['pending', 'processing', 'completed', 'failed', 'refunded'], required),
  transactionId: String,
  gatewayResponse: Object,
  refundAmount: Number (default: 0),
  refundReason: String,
  refundedAt: Date,
  fees: {
    platformFee: Number,
    processingFee: Number,
    doctorAmount: Number
  },
  createdAt: Date,
  updatedAt: Date
}
```

### 7. HealthRecords Collection
```javascript
{
  _id: ObjectId,
  patientId: ObjectId (ref: 'Users', required),
  doctorId: ObjectId (ref: 'Doctors'),
  appointmentId: ObjectId (ref: 'Appointments'),
  recordType: String (enum: ['vital', 'lab', 'imaging', 'medication', 'allergy', 'immunization', 'surgery', 'other']),
  title: String (required),
  description: String,
  value: String,
  unit: String,
  date: Date (required),
  files: [{
    fileName: String,
    fileUrl: String,
    fileType: String,
    fileSize: Number
  }],
  isPrivate: Boolean (default: false),
  tags: [String],
  createdAt: Date,
  updatedAt: Date
}
```

### 8. Reviews Collection
```javascript
{
  _id: ObjectId,
  patientId: ObjectId (ref: 'Users', required),
  doctorId: ObjectId (ref: 'Doctors', required),
  appointmentId: ObjectId (ref: 'Appointments', required),
  rating: Number (min: 1, max: 5, required),
  comment: String,
  aspects: {
    punctuality: Number (1-5),
    communication: Number (1-5),
    treatment: Number (1-5),
    facility: Number (1-5)
  },
  isAnonymous: Boolean (default: false),
  isVerified: Boolean (default: false),
  response: {
    comment: String,
    respondedBy: ObjectId (ref: 'Users'),
    respondedAt: Date
  },
  createdAt: Date,
  updatedAt: Date
}
```

### 9. Notifications Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'Users', required),
  type: String (enum: ['appointment', 'payment', 'prescription', 'reminder', 'system', 'promotion']),
  title: String (required),
  message: String (required),
  data: Object,
  isRead: Boolean (default: false),
  channels: [String] (enum: ['email', 'sms', 'push', 'in-app']),
  sentAt: Date,
  readAt: Date,
  expiresAt: Date,
  priority: String (enum: ['low', 'medium', 'high', 'urgent'], default: 'medium'),
  createdAt: Date
}
```

### 10. Settings Collection
```javascript
{
  _id: ObjectId,
  key: String (unique, required),
  value: Mixed (required),
  type: String (enum: ['string', 'number', 'boolean', 'object', 'array']),
  category: String (enum: ['general', 'payment', 'notification', 'email', 'sms', 'security']),
  description: String,
  isPublic: Boolean (default: false),
  updatedBy: ObjectId (ref: 'Users'),
  createdAt: Date,
  updatedAt: Date
}
```

### 11. Hospitals Collection
```javascript
{
  _id: ObjectId,
  name: String (required),
  type: String (enum: ['hospital', 'clinic', 'medical_center']),
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  contact: {
    phone: String,
    email: String,
    website: String
  },
  facilities: [String],
  specialties: [String],
  isActive: Boolean (default: true),
  rating: {
    average: Number,
    count: Number
  },
  createdAt: Date,
  updatedAt: Date
}
```

### 12. ChatSessions Collection (AI Chatbot)
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'Users'),
  sessionId: String (unique, required),
  messages: [{
    role: String (enum: ['user', 'assistant', 'system']),
    content: String,
    timestamp: Date,
    metadata: Object
  }],
  status: String (enum: ['active', 'closed', 'escalated']),
  category: String (enum: ['general', 'appointment', 'prescription', 'billing', 'technical']),
  priority: String (enum: ['low', 'medium', 'high']),
  assignedTo: ObjectId (ref: 'Users'),
  tags: [String],
  createdAt: Date,
  updatedAt: Date,
  closedAt: Date
}
```

## 🔗 Indexes for Performance

### Users Collection
- `{ email: 1 }` (unique)
- `{ phone: 1 }` (unique)
- `{ role: 1 }`
- `{ isActive: 1 }`

### Doctors Collection
- `{ userId: 1 }` (unique)
- `{ specialization: 1 }`
- `{ isVerified: 1 }`
- `{ "address.coordinates": "2dsphere" }` (geospatial)

### Appointments Collection
- `{ patientId: 1, appointmentDate: 1 }`
- `{ doctorId: 1, appointmentDate: 1 }`
- `{ status: 1 }`
- `{ appointmentDate: 1 }`

### Schedules Collection
- `{ doctorId: 1, date: 1 }` (unique)
- `{ date: 1 }`

### Payments Collection
- `{ appointmentId: 1 }`
- `{ patientId: 1 }`
- `{ paymentStatus: 1 }`
- `{ createdAt: 1 }`

## 📊 Data Relationships

### One-to-Many Relationships
- User → Appointments (Patient)
- Doctor → Appointments
- User → HealthRecords (Patient)
- User → Reviews (Patient)
- Doctor → Reviews
- User → Notifications

### Many-to-Many Relationships
- Doctor ↔ Specializations
- Doctor ↔ Hospitals
- User ↔ Languages

### Embedded Documents
- User preferences and address
- Doctor availability and ratings
- Appointment location and reminders
- Payment fees and gateway response
