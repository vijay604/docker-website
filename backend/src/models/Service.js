const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      maxlength: [100, 'Service name cannot exceed 100 characters'],
    },
    category: {
      type: String,
      required: [true, 'Service category is required'],
      trim: true,
      maxlength: [50, 'Category cannot exceed 50 characters'],
    },
    durationMinutes: {
      type: Number,
      required: [true, 'Duration in minutes is required'],
      min: [5, 'Duration must be at least 5 minutes'],
      max: [720, 'Duration cannot exceed 720 minutes (12 hours)'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

serviceSchema.index({ category: 1, isActive: 1 });
serviceSchema.index({ name: 'text', category: 'text' });

module.exports = mongoose.model('Service', serviceSchema);
