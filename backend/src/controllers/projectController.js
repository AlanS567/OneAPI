const Project = require('../models/Project');
const APIConfig = require('../models/APIConfig');
const DBConnection = require('../models/DBConnection');
const FieldMapping = require('../models/FieldMapping');

// @desc    Get all projects for logged in user
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user._id })
      .sort({ lastActivity: -1 });

    res.json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
const getProject = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Get related data counts
    const apiCount = await APIConfig.countDocuments({ project: project._id });
    const dbConnectionCount = await DBConnection.countDocuments({ project: project._id });
    const mappingCount = await FieldMapping.countDocuments({ project: project._id });

    project.apiCount = apiCount;
    project.dbConnectionCount = dbConnectionCount;
    project.mappingCount = mappingCount;

    await project.save();

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res) => {
  try {
    const { name, description, color } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a project name'
      });
    }

    const project = await Project.create({
      name,
      description,
      color: color || '#667eea',
      user: req.user._id
    });

    res.status(201).json({
      success: true,
      data: project,
      message: 'Project created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
const updateProject = async (req, res) => {
  try {
    let project = await Project.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    res.json({
      success: true,
      data: project,
      message: 'Project updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Delete related data
    await APIConfig.deleteMany({ project: project._id });
    await DBConnection.deleteMany({ project: project._id });
    await FieldMapping.deleteMany({ project: project._id });

    await project.deleteOne();

    res.json({
      success: true,
      message: 'Project and related data deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get project statistics
// @route   GET /api/projects/:id/stats
// @access  Private
const getProjectStats = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const apiConfigs = await APIConfig.find({ project: project._id });
    const dbConnections = await DBConnection.find({ project: project._id });
    const mappings = await FieldMapping.find({ project: project._id });

    const stats = {
      totalAPIs: apiConfigs.length,
      connectedAPIs: apiConfigs.filter(api => api.status === 'connected').length,
      totalDatabases: dbConnections.length,
      connectedDatabases: dbConnections.filter(db => db.status === 'connected').length,
      totalMappings: mappings.length,
      activeMappings: mappings.filter(m => m.status === 'active').length,
      averageCompletion: mappings.length > 0 
        ? Math.round(mappings.reduce((sum, m) => sum + m.completionPercentage, 0) / mappings.length)
        : 0
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  getProjectStats
};
