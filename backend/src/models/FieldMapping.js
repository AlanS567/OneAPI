const mongoose = require('mongoose');

const fieldMappingSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a mapping name'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  apiConfig: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'APIConfig',
    required: true
  },
  dbConnection: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DBConnection',
    required: true
  },
  tableName: {
    type: String,
    required: true
  },
  mappings: [{
    apiField: {
      name: String,
      path: String,
      type: String
    },
    dbColumn: {
      name: String,
      type: String,
      nullable: Boolean
    },
    transformation: {
      type: String,
      config: mongoose.Schema.Types.Mixed
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100
    },
    isAIGenerated: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: ['mapped', 'pending', 'error'],
      default: 'mapped'
    }
  }],
  status: {
    type: String,
    enum: ['draft', 'active', 'inactive'],
    default: 'draft'
  },
  completionPercentage: {
    type: Number,
    default: 0
  },
  lastSynced: Date,
  syncStats: {
    totalRecords: Number,
    successCount: Number,
    errorCount: Number,
    lastSyncTime: Number
  }
}, {
  timestamps: true
});

// Calculate completion percentage before saving
fieldMappingSchema.pre('save', function(next) {
  if (this.mappings && this.mappings.length > 0) {
    const mappedCount = this.mappings.filter(m => m.status === 'mapped').length;
    this.completionPercentage = Math.round((mappedCount / this.mappings.length) * 100);
  }
  next();
});

module.exports = mongoose.model('FieldMapping', fieldMappingSchema);
