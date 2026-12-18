import mongoose from 'mongoose';

const quotationItemSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
    },
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Item quantity is required'],
      min: [1, 'Item quantity must be at least 1'],
    },
    unitPrice: {
      type: Number,
      required: [true, 'Item unit price is required'],
      min: [0, 'Item unit price cannot be negative'],
    },
    amount: {
      type: Number,
      required: [true, 'Item amount is required'],
      min: [0, 'Item amount cannot be negative'],
    },
  },
  { _id: false },
);

const quotationSchema = new mongoose.Schema(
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
    items: {
      type: [quotationItemSchema],
      required: [true, 'Quotation items are required'],
      validate: {
        validator: (items) => items.length > 0,
        message: 'A quotation must contain at least one item',
      },
    },
    subtotal: {
      type: Number,
      required: [true, 'Subtotal is required'],
      min: [0, 'Subtotal cannot be negative'],
      validate: {
        validator: Number.isFinite,
        message: 'Subtotal must be a finite number',
      },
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
          this.advancePercentage = 20;
          this.balancePercentage = 80;
          this.advanceAmount = Math.round(value * 20) / 100;
          this.balanceAmount =
            Math.round((value - this.advanceAmount) * 100) / 100;
        }
        return value;
      },
    },
    advancePercentage: {
      type: Number,
      default: 20,
      enum: [20],
    },
    advanceAmount: {
      type: Number,
      required: [true, 'Advance amount is required'],
      min: [0, 'Advance amount cannot be negative'],
    },
    balancePercentage: {
      type: Number,
      default: 80,
      enum: [80],
    },
    balanceAmount: {
      type: Number,
      required: [true, 'Balance amount is required'],
      min: [0, 'Balance amount cannot be negative'],
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      required: true,
    },
    validUntil: {
      type: Date,
      required: [true, 'Validity date is required'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'quotations',
  },
);

quotationSchema.pre('validate', function () {
  if (typeof this.totalAmount === 'number' && this.totalAmount >= 0) {
    this.advancePercentage = 20;
    this.balancePercentage = 80;
    this.advanceAmount = Math.round(this.totalAmount * 20) / 100;
    this.balanceAmount =
      Math.round((this.totalAmount - this.advanceAmount) * 100) / 100;
  }
});

quotationSchema.index({ booking: 1, createdAt: -1 });
quotationSchema.index({ customer: 1, status: 1 });

const Quotation = mongoose.models.Quotation || mongoose.model('Quotation', quotationSchema);

export default Quotation;
