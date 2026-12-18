import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Service category is required'],
      enum: ['Food & Catering', 'Decoration', 'Lighting', 'Sound System'],
    },
    description: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
    },
    basePrice: {
      type: Number,
      required: [true, 'Base price is required'],
      min: [0, 'Base price cannot be negative'],
    },
    pricingUnit: {
      type: String,
      required: [true, 'Pricing unit is required'],
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'services',
  },
);

serviceSchema.index({ category: 1, isActive: 1 });
serviceSchema.index({ name: 1 });

const Service = mongoose.models.Service || mongoose.model('Service', serviceSchema);

export default Service;
