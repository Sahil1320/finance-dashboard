const mongoose = require('mongoose');

const RECORD_TYPES = {
  INCOME: 'income',
  EXPENSE: 'expense',
};

const CATEGORIES = [
  'salary',
  'freelance',
  'investment',
  'rental',
  'business',
  'food',
  'transport',
  'utilities',
  'healthcare',
  'entertainment',
  'education',
  'shopping',
  'insurance',
  'tax',
  'other',
];

const recordSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    type: {
      type: String,
      required: [true, 'Type is required'],
      enum: {
        values: Object.values(RECORD_TYPES),
        message: 'Type must be income or expense',
      },
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      lowercase: true,
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Soft delete flag — deleted records are hidden but not removed from DB
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Always exclude soft-deleted records from queries by default
// List only read operations — deleteMany/findOneAndDelete must NOT be included
const READ_OPERATIONS = ['find', 'findOne', 'findOneAndUpdate', 'countDocuments', 'count'];
READ_OPERATIONS.forEach((op) => {
  recordSchema.pre(op, function () {
    this.where({ isDeleted: false });
  });
});

// Indexes for common filter/sort queries
recordSchema.index({ type: 1, date: -1 });
recordSchema.index({ category: 1 });
recordSchema.index({ createdBy: 1, date: -1 });

const Record = mongoose.model('Record', recordSchema);
module.exports = { Record, RECORD_TYPES, CATEGORIES };
