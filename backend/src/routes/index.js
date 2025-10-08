const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Auth routes
const { signup, login, getMe, updateProfile } = require('../controllers/authController');
router.post('/auth/signup', signup);
router.post('/auth/login', login);
router.get('/auth/me', protect, getMe);
router.put('/auth/profile', protect, updateProfile);

// Project routes
const {
  getProjects, getProject, createProject, updateProject, deleteProject, getProjectStats
} = require('../controllers/projectController');
router.get('/projects', protect, getProjects);
router.get('/projects/:id', protect, getProject);
router.post('/projects', protect, createProject);
router.put('/projects/:id', protect, updateProject);
router.delete('/projects/:id', protect, deleteProject);
router.get('/projects/:id/stats', protect, getProjectStats);

// DB Connection routes
const {
  getDBConnections, getDBConnection, createDBConnection, updateDBConnection,
  deleteDBConnection, testDBConnection, getDBSchema
} = require('../controllers/dbConnectionController');
router.get('/db-connections', protect, getDBConnections);
router.get('/db-connections/:id', protect, getDBConnection);
router.post('/db-connections', protect, createDBConnection);
router.put('/db-connections/:id', protect, updateDBConnection);
router.delete('/db-connections/:id', protect, deleteDBConnection);
router.post('/db-connections/:id/test', protect, testDBConnection);
router.get('/db-connections/:id/schema', protect, getDBSchema);

// API Config and Mapping routes
const {
  getAPIConfigs, createAPIConfig, testAPIConfig,
  getMappings, createMapping, updateMapping, getAIMappingSuggestions
} = require('../controllers/apiMappingController');
router.get('/api-configs', protect, getAPIConfigs);
router.post('/api-configs', protect, createAPIConfig);
router.post('/api-configs/:id/test', protect, testAPIConfig);
router.get('/mappings', protect, getMappings);
router.post('/mappings', protect, createMapping);
router.put('/mappings/:id', protect, updateMapping);
router.post('/mappings/ai-suggestions', protect, getAIMappingSuggestions);

module.exports = router;
