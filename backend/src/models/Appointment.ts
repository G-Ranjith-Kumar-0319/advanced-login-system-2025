import mongoose, { Document, Schema } from "mongoose";

export interface IAppointment extends Document {
  patientId: mongoose.Types.ObjectId;
  doctorId: mongoose.Types.ObjectId;
  appointmentDate: Date;
  appointmentTime: string;
  duration: number; // in minutes
  status:
    | "scheduled"
    | "confirmed"
    | "in-progress"
    | "completed"
    | "cancelled"
    | "no-show";
  consultationType: "in-person" | "video" | "phone";
  reason?: string;
  symptoms?: string[];
  notes?: string;
  diagnosis?: string;
  prescription?: mongoose.Types.ObjectId;
  followUpRequired: boolean;
  followUpDate?: Date;
  paymentStatus: "pending" | "paid" | "refunded" | "failed";
  paymentId?: mongoose.Types.ObjectId;
  meetingLink?: string;
  location: {
    type: "clinic" | "hospital" | "online";
    address?: string;
    room?: string;
  };
  reminders: Array<{
    type: "email" | "sms" | "push";
    sentAt: Date;
    status: "sent" | "delivered" | "failed";
  }>;
  cancellationReason?: string;
  cancelledBy?: mongoose.Types.ObjectId;
  cancelledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema = new Schema<IAppointment>(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Patient ID is required"],
    },
    doctorId: {
      type: Schema.Types.ObjectId,
      ref: "Doctor",
      required: [true, "Doctor ID is required"],
    },
    appointmentDate: {
      type: Date,
      required: [true, "Appointment date is required"],
      validate: {
        validator: function (this: IAppointment, value: Date) {
          return value >= new Date();
        },
        message: "Appointment date must be in the future",
      },
    },
    appointmentTime: {
      type: String,
      required: [true, "Appointment time is required"],
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"],
    },
    duration: {
      type: Number,
      default: 30,
      min: [15, "Duration must be at least 15 minutes"],
      max: [240, "Duration cannot exceed 4 hours"],
    },
    status: {
      type: String,
      enum: [
        "scheduled",
        "confirmed",
        "in-progress",
        "completed",
        "cancelled",
        "no-show",
      ],
      default: "scheduled",
    },
    consultationType: {
      type: String,
      enum: ["in-person", "video", "phone"],
      required: [true, "Consultation type is required"],
    },
    reason: {
      type: String,
      trim: true,
      maxlength: [500, "Reason cannot exceed 500 characters"],
    },
    symptoms: [
      {
        type: String,
        trim: true,
        maxlength: [100, "Symptom cannot exceed 100 characters"],
      },
    ],
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
    },
    diagnosis: {
      type: String,
      trim: true,
      maxlength: [500, "Diagnosis cannot exceed 500 characters"],
    },
    prescription: {
      type: Schema.Types.ObjectId,
      ref: "Prescription",
    },
    followUpRequired: {
      type: Boolean,
      default: false,
    },
    followUpDate: {
      type: Date,
      validate: {
        validator: function (this: IAppointment, value: Date) {
          return !value || value > this.appointmentDate;
        },
        message: "Follow-up date must be after appointment date",
      },
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded", "failed"],
      default: "pending",
    },
    paymentId: {
      type: Schema.Types.ObjectId,
      ref: "Payment",
    },
    meetingLink: {
      type: String,
      validate: {
        validator: function (this: IAppointment, value: string) {
          return !value || /^https?:\/\/.+/.test(value);
        },
        message: "Meeting link must be a valid URL",
      },
    },
    location: {
      type: {
        type: String,
        enum: ["clinic", "hospital", "online"],
        required: true,
      },
      address: {
        type: String,
        trim: true,
      },
      room: {
        type: String,
        trim: true,
      },
    },
    reminders: [
      {
        type: {
          type: String,
          enum: ["email", "sms", "push"],
          required: true,
        },
        sentAt: {
          type: Date,
          required: true,
        },
        status: {
          type: String,
          enum: ["sent", "delivered", "failed"],
          required: true,
        },
      },
    ],
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: [500, "Cancellation reason cannot exceed 500 characters"],
    },
    cancelledBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    cancelledAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for better performance
AppointmentSchema.index({ patientId: 1, appointmentDate: 1 });
AppointmentSchema.index({ doctorId: 1, appointmentDate: 1 });
AppointmentSchema.index({ status: 1 });
AppointmentSchema.index({ appointmentDate: 1 });
AppointmentSchema.index({ paymentStatus: 1 });
AppointmentSchema.index({ consultationType: 1 });
AppointmentSchema.index({ createdAt: -1 });

// Compound indexes
AppointmentSchema.index(
  { doctorId: 1, appointmentDate: 1, appointmentTime: 1 },
  { unique: true }
);
AppointmentSchema.index({ patientId: 1, status: 1 });
AppointmentSchema.index({ doctorId: 1, status: 1 });

// Virtual for appointment end time
AppointmentSchema.virtual("endTime").get(function (this: IAppointment) {
  const startTime = this.appointmentTime.split(":");
  const startMinutes = parseInt(startTime[0]) * 60 + parseInt(startTime[1]);
  const endMinutes = startMinutes + this.duration;
  const endHours = Math.floor(endMinutes / 60);
  const endMins = endMinutes % 60;
  return `${endHours
    .toString()
    .padStart(2, "0")}:${endMins.toString().padStart(2, "0")}`;
});

// Virtual for is upcoming
AppointmentSchema.virtual("isUpcoming").get(function (this: IAppointment) {
  const now = new Date();
  const appointmentDateTime = new Date(this.appointmentDate);
  appointmentDateTime.setHours(
    parseInt(this.appointmentTime.split(":")[0]),
    parseInt(this.appointmentTime.split(":")[1])
  );
  return appointmentDateTime > now && this.status === "scheduled";
});

// Pre-save middleware to validate appointment time
AppointmentSchema.pre("save", async function (this: IAppointment, next) {
  // Check if doctor is available at this time
  if (
    this.isNew ||
    this.isModified("appointmentDate") ||
    this.isModified("appointmentTime")
  ) {
    const Doctor = mongoose.model("Doctor");
    const doctor = await Doctor.findById(this.doctorId);

    if (!doctor) {
      return next(new Error("Doctor not found"));
    }

    if (!doctor.isAvailable) {
      return next(new Error("Doctor is not available for appointments"));
    }

    // Check if appointment time is within doctor's working hours
    const appointmentDay = this.appointmentDate.getDay();
    const workingDay = doctor.availability.workingDays.includes(appointmentDay);

    if (!workingDay) {
      return next(new Error("Doctor does not work on this day"));
    }

    // Check if appointment time is within working hours
    const appointmentTime = this.appointmentTime;
    const workingStart = doctor.availability.workingHours.start;
    const workingEnd = doctor.availability.workingHours.end;

    if (appointmentTime < workingStart || appointmentTime >= workingEnd) {
      return next(new Error("Appointment time is outside working hours"));
    }
  }

  next();
});

// Pre-save middleware to update status based on date
AppointmentSchema.pre("save", function (this: IAppointment, next) {
  const now = new Date();
  const appointmentDateTime = new Date(this.appointmentDate);
  appointmentDateTime.setHours(
    parseInt(this.appointmentTime.split(":")[0]),
    parseInt(this.appointmentTime.split(":")[1])
  );

  // Auto-update status based on time
  if (this.status === "scheduled" && appointmentDateTime <= now) {
    this.status = "no-show";
  }

  next();
});

export default mongoose.model<IAppointment>("Appointment", AppointmentSchema);
