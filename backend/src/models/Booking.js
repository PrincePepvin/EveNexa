import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer is required'],
    },
    eventType: {
      type: String,
      required: [true, 'Event type is required'],
      trim: true,
    },
    eventDate: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      trim: true,
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      trim: true,
    },
    guestCount: {
      type: Number,
      required: [true, 'Guest count is required'],
      min: [1, 'Guest count must be at least 1'],
    },
    venueName: {
      type: String,
      required: [true, 'Venue name is required'],
      trim: true,
    },
    venueAddress: {
      type: String,
      required: [true, 'Venue address is required'],
      trim: true,
    },
    venueDetails: {
      type: String,
      trim: true,
    },
    selectedServices: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Service',
        },
      ],
      required: [true, 'At least one selected service is required'],
      validate: {
        validator: (services) => services.length > 0,
        message: 'At least one selected service is required',
      },
    },
    estimatedAmount: {
      type: Number,
      required: [true, 'Estimated amount is required'],
      min: [0, 'Estimated amount cannot be negative'],
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
      required: true,
    },
    specialInstructions: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'bookings',
  },
);

bookingSchema.index({ customer: 1, eventDate: -1 });
bookingSchema.index({ eventDate: 1 });

const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);

export default Booking;
