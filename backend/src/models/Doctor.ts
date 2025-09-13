import mongoose, { Document, Schema } from "mongoose";

export interface IDoctor extends Document {
  userId: mongoose.Types.ObjectId;
  licenseNumber: string;
  specialization: string[];
  subSpecialization?: string[];
  experience: number;
  education: Array<{
    degree: string;
    institution: string;
    year: number;
  }>;
  certifications: Array<{
    name: string;
    issuer: string;
    date: Date;
    expiryDate?: Date;
  }>;
  languages: string[];
  consultationFee: number;
  followUpFee?: number;
  emergencyFee?: number;
  bio?: string;
  achievements?: string[];
  hospitalAffiliations: Array<{
    hospitalId: mongoose.Types.ObjectId;
    position: string;
    startDate: Date;
    endDate?: Date;
    isCurrent: boolean;
  }>;
  availability: {
    timeSlots: Array<{
      dayOfWeek: number; // 0-6 (Sunday-Saturday)
      startTime: string;
      endTime: string;
      isAvailable: boolean;
    }>;
    workingDays: number[]; // 0-6
    workingHours: {
      start: string;
      end: string;
    };
    breakTime: Array<{
      start: string;
      end: string;
    }>;
  };
  rating: {
    average: number;
    count: number;
  };
  isVerified: boolean;
  isAvailable: boolean;
  consultationTypes: ("in-person" | "video" | "phone")[];
  maxPatientsPerDay: number;
  createdAt: Date;
  updatedAt: Date;
}

const DoctorSchema = new Schema<IDoctor>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    licenseNumber: {
      type: String,
      required: [true, "License number is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    specialization: [
      {
        type: String,
        required: [true, "At least one specialization is required"],
        trim: true,
        enum: [
          "Cardiology",
          "Dermatology",
          "Endocrinology",
          "Gastroenterology",
          "Hematology",
          "Infectious Disease",
          "Nephrology",
          "Neurology",
          "Oncology",
          "Pediatrics",
          "Psychiatry",
          "Pulmonology",
          "Rheumatology",
          "Urology",
          "Gynecology",
          "Orthopedics",
          "Ophthalmology",
          "ENT",
          "General Medicine",
          "Emergency Medicine",
          "Anesthesiology",
          "Radiology",
          "Pathology",
          "Internal Medicine",
        ],
      },
    ],
    subSpecialization: [
      {
        type: String,
        trim: true,
      },
    ],
    experience: {
      type: Number,
      required: [true, "Experience is required"],
      min: [0, "Experience cannot be negative"],
      max: [50, "Experience cannot exceed 50 years"],
    },
    education: [
      {
        degree: {
          type: String,
          required: true,
          trim: true,
        },
        institution: {
          type: String,
          required: true,
          trim: true,
        },
        year: {
          type: Number,
          required: true,
          min: [1900, "Year must be after 1900"],
          max: [new Date().getFullYear(), "Year cannot be in the future"],
        },
      },
    ],
    certifications: [
      {
        name: {
          type: String,
          required: true,
          trim: true,
        },
        issuer: {
          type: String,
          required: true,
          trim: true,
        },
        date: {
          type: Date,
          required: true,
        },
        expiryDate: {
          type: Date,
          validate: {
            validator: function (this: IDoctor, value: Date) {
              return (
                !value ||
                value > this.certifications[this.certifications.length - 1].date
              );
            },
            message: "Expiry date must be after certification date",
          },
        },
      },
    ],
    languages: [
      {
        type: String,
        trim: true,
        enum: [
          "English",
          "Spanish",
          "French",
          "German",
          "Hindi",
          "Arabic",
          "Chinese",
          "Japanese",
          "Portuguese",
          "Russian",
        ],
      },
    ],
    consultationFee: {
      type: Number,
      required: [true, "Consultation fee is required"],
      min: [0, "Consultation fee cannot be negative"],
    },
    followUpFee: {
      type: Number,
      min: [0, "Follow-up fee cannot be negative"],
    },
    emergencyFee: {
      type: Number,
      min: [0, "Emergency fee cannot be negative"],
    },
    bio: {
      type: String,
      maxlength: [1000, "Bio cannot exceed 1000 characters"],
      trim: true,
    },
    achievements: [
      {
        type: String,
        trim: true,
        maxlength: [200, "Achievement cannot exceed 200 characters"],
      },
    ],
    hospitalAffiliations: [
      {
        hospitalId: {
          type: Schema.Types.ObjectId,
          ref: "Hospital",
        },
        position: {
          type: String,
          required: true,
          trim: true,
        },
        startDate: {
          type: Date,
          required: true,
        },
        endDate: {
          type: Date,
          validate: {
            validator: function (this: IDoctor, value: Date) {
              return (
                !value ||
                value >=
                  this.hospitalAffiliations[
                    this.hospitalAffiliations.length - 1
                  ].startDate
              );
            },
            message: "End date must be after start date",
          },
        },
        isCurrent: {
          type: Boolean,
          default: false,
        },
      },
    ],
    availability: {
      timeSlots: [
        {
          dayOfWeek: {
            type: Number,
            required: true,
            min: 0,
            max: 6,
          },
          startTime: {
            type: String,
            required: true,
            match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"],
          },
          endTime: {
            type: String,
            required: true,
            match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"],
          },
          isAvailable: {
            type: Boolean,
            default: true,
          },
        },
      ],
      workingDays: [
        {
          type: Number,
          min: 0,
          max: 6,
        },
      ],
      workingHours: {
        start: {
          type: String,
          required: true,
          match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"],
        },
        end: {
          type: String,
          required: true,
          match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"],
        },
      },
      breakTime: [
        {
          start: {
            type: String,
            match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"],
          },
          end: {
            type: String,
            match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"],
          },
        },
      ],
    },
    rating: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },
      count: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    consultationTypes: [
      {
        type: String,
        enum: ["in-person", "video", "phone"],
        required: true,
      },
    ],
    maxPatientsPerDay: {
      type: Number,
      default: 20,
      min: 1,
      max: 100,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for better performance
DoctorSchema.index({ userId: 1 });
DoctorSchema.index({ specialization: 1 });
DoctorSchema.index({ isVerified: 1 });
DoctorSchema.index({ isAvailable: 1 });
DoctorSchema.index({ "hospitalAffiliations.hospitalId": 1 });
DoctorSchema.index({ "availability.workingDays": 1 });
DoctorSchema.index({ rating: -1 });

// Virtual for full name (populated from User)
DoctorSchema.virtual("fullName", {
  ref: "User",
  localField: "userId",
  foreignField: "_id",
  justOne: true,
});

// Pre-save middleware to validate availability
DoctorSchema.pre("save", function (this: IDoctor, next) {
  // Validate that working days are consistent with time slots
  const workingDays = this.availability.workingDays;
  const timeSlots = this.availability.timeSlots;

  for (const slot of timeSlots) {
    if (!workingDays.includes(slot.dayOfWeek)) {
      return next(new Error("Time slot day must be in working days"));
    }
  }

  next();
});

export default mongoose.model<IDoctor>("Doctor", DoctorSchema);
