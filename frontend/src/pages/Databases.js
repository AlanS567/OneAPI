import React, { useState } from 'react';
import Navigation from '../components/Navigation';
import { Link } from 'react-router-dom';

const Databases = () => {
  const [connections, setConnections] = useState([
    {
      id: 1,
      name: 'Production MySQL',
      type: 'mysql',
      host: 'prod-db.example.com',
      port: 3306,
      database: 'ecommerce_db',
      status: 'connected',
      lastTested: '5 minutes ago',
      tables: 24,
      responseTime: 45
    },
    {
      id: 2,
      name: 'Analytics PostgreSQL',
      type: 'postgresql',
      host: 'analytics.example.com',
      port: 5432,
      database: 'analytics_db',
      status: 'connected',
      lastTested: '1 hour ago',
      tables: 18,
      responseTime: 62
    },
    {
      id: 3,
      name: 'Dev MongoDB',
      type: 'mongodb',
      host: 'dev-mongo.example.com',
      port: 27017,
      database: 'dev_db',
      status: 'error',
      lastTested: '2 hours ago',
      tables: 0,
      responseTime: 0
    },
    {
      id: 4,
      name: 'CRM Database',
      type: 'mysql',
      host: 'crm-db.example.com',
      port: 3306,
      database: 'crm_data',
      status: 'connected',
      lastTested: '30 minutes ago',
      tables: 32,
      responseTime: 38
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [selectedConnection, setSelectedConnection] = useState(null);
  const [testingConnection, setTestingConnection] = useState(null);

  const handleTestConnection = async (id) => {
    setTestingConnection(id);
    // Simulate testing
    setTimeout(() => {
      setConnections(connections.map(conn => 
        conn.id === id 
          ? { ...conn, status: 'connected', lastTested: 'Just now', responseTime: Math.floor(Math.random() * 100) + 20 }
          : conn
      ));
      setTestingConnection(null);
    }, 2000);
  };

  const handleDeleteConnection = (id) => {
    if (window.confirm('Are you sure you want to delete this connection?')) {
      setConnections(connections.filter(c => c.id !== id));
    }
  };

  const getDbIcon = (type) => {
    const icons = {
      mysql: '🐬',
      postgresql: '🐘',
      mongodb: '🍃',
      mssql: '🔷',
      oracle: '🔴'
    };
    return icons[type] || '🗄️';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <Navigation />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Database Connections</h2>
            <p className="text-gray-600 mt-1">Manage your database integrations</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="mt-4 md:mt-0 btn-primary flex items-center shadow-lg hover:shadow-xl"
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Add Database
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Connections</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{connections.length}</p>
              </div>
              <div className="text-3xl">🗄️</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Connected</p>
                <p className="text-2xl font-bold text-green-600 mt-1">
                  {connections.filter(c => c.status === 'connected').length}
                </p>
              </div>
              <div className="text-3xl">✅</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Errors</p>
                <p className="text-2xl font-bold text-red-600 mt-1">
                  {connections.filter(c => c.status === 'error').length}
                </p>
              </div>
              <div className="text-3xl">⚠️</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Response</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {Math.round(connections.reduce((acc, c) => acc + c.responseTime, 0) / connections.length)}ms
                </p>
              </div>
              <div className="text-3xl">⚡</div>
            </div>
          </div>
        </div>

        {/* Connections List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {connections.map((connection) => (
            <div 
              key={connection.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start space-x-3">
                    <div className="text-4xl">{getDbIcon(connection.type)}</div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{connection.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-medium capitalize">{connection.type}</span> • {connection.host}:{connection.port}
                      </p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                    connection.status === 'connected' ? 'bg-green-100 text-green-800' :
                    connection.status === 'error' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {connection.status}
                  </span>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Database</p>
                      <p className="text-sm font-semibold text-gray-900">{connection.database}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Tables</p>
                      <p className="text-sm font-semibold text-gray-900">{connection.tables}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Response</p>
                      <p className="text-sm font-semibold text-gray-900">{connection.responseTime}ms</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <span className="text-xs text-gray-500">
                    Last tested: {connection.lastTested}
                  </span>
                  <div className="flex items-center space-x-2">
                    <button 
                      onClick={() => handleTestConnection(connection.id)}
                      disabled={testingConnection === connection.id}
                      className="px-3 py-1.5 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors text-sm font-medium disabled:opacity-50"
                    >
                      {testingConnection === connection.id ? (
                        <span className="flex items-center">
                          <svg className="animate-spin h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Testing...
                        </span>
                      ) : 'Test'}
                    </button>
                    <button 
                      onClick={() => {
                        setSelectedConnection(connection);
                        setShowModal(true);
                      }}
                      className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => handleDeleteConnection(connection.id)}
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {connections.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="text-6xl mb-4">🗄️</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No database connections</h3>
            <p className="text-gray-500 mb-4">Add your first database connection to get started</p>
            <button onClick={() => setShowModal(true)} className="btn-primary">
              Add Database
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit Database Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">
                {selectedConnection ? 'Edit Database Connection' : 'Add Database Connection'}
              </h3>
              <button 
                onClick={() => {
                  setShowModal(false);
                  setSelectedConnection(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Connection Name</label>
                  <input
                    type="text"
                    defaultValue={selectedConnection?.name}
                    className="input-primary"
                    placeholder="Production MySQL"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Database Type</label>
                  <select defaultValue={selectedConnection?.type} className="input-primary">
                    <option value="">Select database type</option>
                    <option value="mysql">MySQL</option>
                    <option value="postgresql">PostgreSQL</option>
                    <option value="mongodb">MongoDB</option>
                    <option value="mssql">MS SQL Server</option>
                    <option value="oracle">Oracle</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Host</label>
                  <input
                    type="text"
                    defaultValue={selectedConnection?.host}
                    className="input-primary"
                    placeholder="localhost"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Port</label>
                  <input
                    type="number"
                    defaultValue={selectedConnection?.port}
                    className="input-primary"
                    placeholder="3306"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Database Name</label>
                  <input
                    type="text"
                    defaultValue={selectedConnection?.database}
                    className="input-primary"
                    placeholder="my_database"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                  <input
                    type="text"
                    className="input-primary"
                    placeholder="root"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <input
                    type="password"
                    className="input-primary"
                    placeholder="••••••••"
                  />
                </div>

                <div className="col-span-2">
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                    <span className="ml-2 text-sm text-gray-700">Use SSL Connection</span>
                  </label>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button type="button" className="flex-1 btn-secondary">
                  Test Connection
                </button>
                <button type="submit" className="flex-1 btn-primary">
                  {selectedConnection ? 'Update Connection' : 'Add Connection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Databases;
