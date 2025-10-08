const mongoose = require('mongoose');

const apiConfigSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide an API name'],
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
  baseUrl: {
    type: String,
    required: [true, 'Please provide a base URL'],
    trim: true
  },
  authType: {
    type: String,
    enum: ['none', 'api-key', 'bearer', 'basic', 'oauth2'],
    default: 'none'
  },
  authConfig: {
    apiKey: String,
    apiKeyHeader: String,
    bearerToken: String,
    username: String,
    password: String,
    oauth2Config: mongoose.Schema.Types.Mixed
  },
  headers: [{
    key: String,
    value: String,
    enabled: {
      type: Boolean,
      default: true
    }
  }],
  endpoints: [{
    name: String,
    path: String,
    method: {
      type: String,
      enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      default: 'GET'
    },
    description: String
  }],
  status: {
    type: String,
    enum: ['connected', 'disconnected', 'error'],
    default: 'disconnected'
  },
  lastTested: Date,
  testResult: {
    success: Boolean,
    responseTime: Number,
    statusCode: Number,
    message: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('APIConfig', apiConfigSchema);
