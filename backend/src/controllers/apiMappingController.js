const APIConfig = require('../models/APIConfig');
const FieldMapping = require('../models/FieldMapping');
const Project = require('../models/Project');
const axios = require('axios');

// ============ API CONFIG CONTROLLER ============

// Get all API configs
const getAPIConfigs = async (req, res) => {
  try {
    const { projectId } = req.query;
    const query = { user: req.user._id };
    if (projectId) query.project = projectId;

    const configs = await APIConfig.find(query).populate('project', 'name').sort({ createdAt: -1 });
    res.json({ success: true, count: configs.length, data: configs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create API config
const createAPIConfig = async (req, res) => {
  try {
    const { name, description, projectId, baseUrl, authType, authConfig, headers } = req.body;

    if (!name || !projectId || !baseUrl) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const project = await Project.findOne({ _id: projectId, user: req.user._id });
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const config = await APIConfig.create({
      name, description, project: projectId, user: req.user._id,
      baseUrl, authType: authType || 'none', authConfig, headers
    });

    project.apiCount = await APIConfig.countDocuments({ project: projectId });
    await project.save();

    res.status(201).json({ success: true, data: config, message: 'API configuration created successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Test API config
const testAPIConfig = async (req, res) => {
  try {
    const config = await APIConfig.findOne({ _id: req.params.id, user: req.user._id });
    if (!config) {
      return res.status(404).json({ success: false, message: 'API configuration not found' });
    }

    const startTime = Date.now();
    let testResult = { success: false, message: '', responseTime: 0, statusCode: 0 };

    try {
      const headers = {};
      if (config.headers) {
        config.headers.forEach(h => {
          if (h.enabled) headers[h.key] = h.value;
        });
      }

      if (config.authType === 'bearer' && config.authConfig.bearerToken) {
        headers['Authorization'] = `Bearer ${config.authConfig.bearerToken}`;
      } else if (config.authType === 'api-key' && config.authConfig.apiKey) {
        headers[config.authConfig.apiKeyHeader || 'X-API-Key'] = config.authConfig.apiKey;
      }

      const response = await axios.get(config.baseUrl, { headers, timeout: 10000 });
      testResult.success = true;
      testResult.statusCode = response.status;
      testResult.message = 'API connection successful';
      config.status = 'connected';
    } catch (apiError) {
      testResult.success = false;
      testResult.statusCode = apiError.response?.status || 0;
      testResult.message = apiError.message || 'Failed to connect to API';
      config.status = 'error';
    }

    testResult.responseTime = Date.now() - startTime;
    config.lastTested = Date.now();
    config.testResult = testResult;
    await config.save();

    res.json({ success: testResult.success, data: { status: config.status, testResult: config.testResult }, message: testResult.message });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============ FIELD MAPPING CONTROLLER ============

// Get all mappings
const getMappings = async (req, res) => {
  try {
    const { projectId } = req.query;
    const query = { user: req.user._id };
    if (projectId) query.project = projectId;

    const mappings = await FieldMapping.find(query)
      .populate('project', 'name')
      .populate('apiConfig', 'name')
      .populate('dbConnection', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: mappings.length, data: mappings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create mapping
const createMapping = async (req, res) => {
  try {
    const { name, description, projectId, apiConfigId, dbConnectionId, tableName, mappings } = req.body;

    if (!name || !projectId || !apiConfigId || !dbConnectionId || !tableName) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const project = await Project.findOne({ _id: projectId, user: req.user._id });
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const mapping = await FieldMapping.create({
      name, description, project: projectId, user: req.user._id,
      apiConfig: apiConfigId, dbConnection: dbConnectionId, tableName,
      mappings: mappings || []
    });

    project.mappingCount = await FieldMapping.countDocuments({ project: projectId });
    await project.save();

    res.status(201).json({ success: true, data: mapping, message: 'Field mapping created successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update mapping
const updateMapping = async (req, res) => {
  try {
    let mapping = await FieldMapping.findOne({ _id: req.params.id, user: req.user._id });
    if (!mapping) {
      return res.status(404).json({ success: false, message: 'Field mapping not found' });
    }

    mapping = await FieldMapping.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, data: mapping, message: 'Field mapping updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// AI Mapping Suggestions (placeholder)
const getAIMappingSuggestions = async (req, res) => {
  try {
    const { apiFields, dbColumns } = req.body;

    // Simple AI logic: match by name similarity
    const suggestions = [];
    
    apiFields.forEach(apiField => {
      dbColumns.forEach(dbCol => {
        const apiName = apiField.name.toLowerCase().replace(/[_-]/g, '');
        const dbName = dbCol.name.toLowerCase().replace(/[_-]/g, '');
        
        if (apiName.includes(dbName) || dbName.includes(apiName)) {
          suggestions.push({
            apiField: apiField,
            dbColumn: dbCol,
            confidence: 85,
            reason: 'Name similarity match'
          });
        } else if (apiField.type === dbCol.type) {
          suggestions.push({
            apiField: apiField,
            dbColumn: dbCol,
            confidence: 60,
            reason: 'Data type match'
          });
        }
      });
    });

    res.json({ success: true, data: suggestions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAPIConfigs,
  createAPIConfig,
  testAPIConfig,
  getMappings,
  createMapping,
  updateMapping,
  getAIMappingSuggestions
};
