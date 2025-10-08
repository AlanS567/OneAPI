const mongoose = require('mongoose');

const dbConnectionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a connection name'],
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
  type: {
    type: String,
    enum: ['mysql', 'postgresql', 'mongodb', 'mssql', 'oracle'],
    required: [true, 'Please specify database type']
  },
  host: {
    type: String,
    required: [true, 'Please provide host']
  },
  port: {
    type: Number,
    required: [true, 'Please provide port']
  },
  database: {
    type: String,
    required: [true, 'Please provide database name']
  },
  username: {
    type: String,
    required: [true, 'Please provide username']
  },
  password: {
    type: String,
    required: [true, 'Please provide password'],
    select: false
  },
  ssl: {
    type: Boolean,
    default: false
  },
  connectionString: {
    type: String,
    select: false
  },
  status: {
    type: String,
    enum: ['connected', 'disconnected', 'error'],
    default: 'disconnected'
  },
  lastTested: Date,
  testResult: {
    success: Boolean,
    responseTime: Number,
    message: String,
    tablesCount: Number
  },
  schema: {
    tables: [{
      name: String,
      columns: [{
        name: String,
        type: String,
        nullable: Boolean,
        isPrimaryKey: Boolean,
        isForeignKey: Boolean
      }]
    }]
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('DBConnection', dbConnectionSchema);
