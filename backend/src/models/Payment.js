import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: [true, 'Booking is required'],
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer is required'],
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Total amount cannot be negative'],
      validate: {
        validator: Number.isFinite,
        message: 'Total amount must be a finite number',
      },
      set(value) {
        if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
          this.advanceAmount = Math.round(value * 20) / 100;
          this.balanceAmount =
            Math.round((value - this.advanceAmount) * 100) / 100;
        }
        return value;
      },
    },
    advanceAmount: {
      type: Number,
      default: 0,
      min: [0, 'Advance amount cannot be negative'],
    },
    balanceAmount: {
      type: Number,
      default: 0,
      min: [0, 'Balance amount cannot be negative'],
    },
    paymentMethod: {
      type: String,
      required: [true, 'Payment method is required'],
      trim: true,
    },
    transactionReference: {
      type: String,
      trim: true,
      default: '',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending',
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'payments',
  },
);

paymentSchema.pre('validate', function () {
  if (typeof this.totalAmount === 'number' && this.totalAmount >= 0) {
    this.advanceAmount = Math.round(this.totalAmount * 20) / 100;
    this.balanceAmount =
      Math.round((this.totalAmount - this.advanceAmount) * 100) / 100;
  }
});

paymentSchema.index({ booking: 1, createdAt: -1 });
paymentSchema.index({ customer: 1, paymentStatus: 1 });

const Payment = mongoose.models.Payment || mongoose.model('Payment', paymentSchema);

export default Payment;
