const DBConnection = require('../models/DBConnection');
const Project = require('../models/Project');
const mysql = require('mysql2/promise');
const { Client: PgClient } = require('pg');

// @desc    Get all database connections for a project
// @route   GET /api/db-connections
// @access  Private
const getDBConnections = async (req, res) => {
  try {
    const { projectId } = req.query;

    const query = { user: req.user._id };
    if (projectId) {
      query.project = projectId;
    }

    const connections = await DBConnection.find(query)
      .populate('project', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: connections.length,
      data: connections
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single database connection
// @route   GET /api/db-connections/:id
// @access  Private
const getDBConnection = async (req, res) => {
  try {
    const connection = await DBConnection.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('project', 'name').select('+password');

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Database connection not found'
      });
    }

    res.json({
      success: true,
      data: connection
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create database connection
// @route   POST /api/db-connections
// @access  Private
const createDBConnection = async (req, res) => {
  try {
    const { name, description, projectId, type, host, port, database, username, password, ssl } = req.body;

    // Validation
    if (!name || !projectId || !type || !host || !port || !database || !username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Verify project exists and belongs to user
    const project = await Project.findOne({ _id: projectId, user: req.user._id });
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const connection = await DBConnection.create({
      name,
      description,
      project: projectId,
      user: req.user._id,
      type,
      host,
      port,
      database,
      username,
      password,
      ssl: ssl || false
    });

    // Update project counts
    project.dbConnectionCount = await DBConnection.countDocuments({ project: projectId });
    await project.save();

    res.status(201).json({
      success: true,
      data: connection,
      message: 'Database connection created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update database connection
// @route   PUT /api/db-connections/:id
// @access  Private
const updateDBConnection = async (req, res) => {
  try {
    let connection = await DBConnection.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Database connection not found'
      });
    }

    connection = await DBConnection.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    res.json({
      success: true,
      data: connection,
      message: 'Database connection updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete database connection
// @route   DELETE /api/db-connections/:id
// @access  Private
const deleteDBConnection = async (req, res) => {
  try {
    const connection = await DBConnection.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Database connection not found'
      });
    }

    await connection.deleteOne();

    // Update project counts
    const project = await Project.findById(connection.project);
    if (project) {
      project.dbConnectionCount = await DBConnection.countDocuments({ project: connection.project });
      await project.save();
    }

    res.json({
      success: true,
      message: 'Database connection deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Test database connection
// @route   POST /api/db-connections/:id/test
// @access  Private
const testDBConnection = async (req, res) => {
  try {
    const connection = await DBConnection.findOne({
      _id: req.params.id,
      user: req.user._id
    }).select('+password');

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Database connection not found'
      });
    }

    const startTime = Date.now();
    let testResult = {
      success: false,
      message: '',
      responseTime: 0,
      tablesCount: 0
    };

    try {
      if (connection.type === 'mysql') {
        // Test MySQL connection
        const mysqlConnection = await mysql.createConnection({
          host: connection.host,
          port: connection.port,
          user: connection.username,
          password: connection.password,
          database: connection.database,
          ssl: connection.ssl ? {} : false
        });

        // Get tables count
        const [rows] = await mysqlConnection.query('SHOW TABLES');
        testResult.tablesCount = rows.length;

        // Get schema information
        const [tables] = await mysqlConnection.query(`
          SELECT TABLE_NAME 
          FROM information_schema.TABLES 
          WHERE TABLE_SCHEMA = ?
        `, [connection.database]);

        const schema = { tables: [] };

        for (const table of tables) {
          const tableName = table.TABLE_NAME;
          const [columns] = await mysqlConnection.query(`
            SELECT 
              COLUMN_NAME as name,
              DATA_TYPE as type,
              IS_NULLABLE as nullable,
              COLUMN_KEY as keyType
            FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
          `, [connection.database, tableName]);

          schema.tables.push({
            name: tableName,
            columns: columns.map(col => ({
              name: col.name,
              type: col.type,
              nullable: col.nullable === 'YES',
              isPrimaryKey: col.keyType === 'PRI',
              isForeignKey: col.keyType === 'MUL'
            }))
          });
        }

        connection.schema = schema;
        await mysqlConnection.end();

        testResult.success = true;
        testResult.message = 'MySQL connection successful';
        connection.status = 'connected';

      } else if (connection.type === 'postgresql') {
        // Test PostgreSQL connection
        const pgClient = new PgClient({
          host: connection.host,
          port: connection.port,
          user: connection.username,
          password: connection.password,
          database: connection.database,
          ssl: connection.ssl ? { rejectUnauthorized: false } : false
        });

        await pgClient.connect();

        // Get tables count
        const tablesResult = await pgClient.query(`
          SELECT table_name 
          FROM information_schema.tables 
          WHERE table_schema = 'public'
        `);
        testResult.tablesCount = tablesResult.rows.length;

        // Get schema information
        const schema = { tables: [] };

        for (const table of tablesResult.rows) {
          const columnsResult = await pgClient.query(`
            SELECT 
              column_name as name,
              data_type as type,
              is_nullable as nullable
            FROM information_schema.columns
            WHERE table_schema = 'public' AND table_name = $1
          `, [table.table_name]);

          const primaryKeysResult = await pgClient.query(`
            SELECT column_name
            FROM information_schema.key_column_usage
            WHERE table_schema = 'public' 
              AND table_name = $1
              AND constraint_name LIKE '%_pkey'
          `, [table.table_name]);

          const primaryKeys = primaryKeysResult.rows.map(row => row.column_name);

          schema.tables.push({
            name: table.table_name,
            columns: columnsResult.rows.map(col => ({
              name: col.name,
              type: col.type,
              nullable: col.nullable === 'YES',
              isPrimaryKey: primaryKeys.includes(col.name),
              isForeignKey: false
            }))
          });
        }

        connection.schema = schema;
        await pgClient.end();

        testResult.success = true;
        testResult.message = 'PostgreSQL connection successful';
        connection.status = 'connected';

      } else {
        testResult.message = `Database type ${connection.type} is not yet supported`;
        connection.status = 'error';
      }

    } catch (dbError) {
      testResult.success = false;
      testResult.message = dbError.message || 'Failed to connect to database';
      connection.status = 'error';
    }

    testResult.responseTime = Date.now() - startTime;
    connection.lastTested = Date.now();
    connection.testResult = testResult;

    await connection.save();

    res.json({
      success: testResult.success,
      data: {
        status: connection.status,
        testResult: connection.testResult,
        schema: connection.schema
      },
      message: testResult.message
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get database schema
// @route   GET /api/db-connections/:id/schema
// @access  Private
const getDBSchema = async (req, res) => {
  try {
    const connection = await DBConnection.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Database connection not found'
      });
    }

    if (!connection.schema || !connection.schema.tables || connection.schema.tables.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Schema not available. Please test the connection first.'
      });
    }

    res.json({
      success: true,
      data: connection.schema
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getDBConnections,
  getDBConnection,
  createDBConnection,
  updateDBConnection,
  deleteDBConnection,
  testDBConnection,
  getDBSchema
};
