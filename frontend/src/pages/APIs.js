import React, { useState } from 'react';
import Navigation from '../components/Navigation';
import { Link } from 'react-router-dom';

const APIs = () => {
  const [apis, setApis] = useState([
    {
      id: 1,
      name: 'Shopify Store API',
      description: 'E-commerce product and order data',
      baseUrl: 'https://mystore.myshopify.com/admin/api/2024-01',
      authType: 'bearer',
      status: 'connected',
      lastTested: '5 minutes ago',
      responseTime: 145,
      endpoints: 8,
      project: 'E-commerce Integration'
    },
    {
      id: 2,
      name: 'Salesforce API',
      description: 'CRM contacts and opportunities',
      baseUrl: 'https://instance.salesforce.com/services/data/v58.0',
      authType: 'oauth2',
      status: 'connected',
      lastTested: '1 hour ago',
      responseTime: 230,
      endpoints: 12,
      project: 'CRM Sync'
    },
    {
      id: 3,
      name: 'Google Analytics 4',
      description: 'Website analytics and events',
      baseUrl: 'https://analyticsdata.googleapis.com/v1beta',
      authType: 'api-key',
      status: 'error',
      lastTested: '2 hours ago',
      responseTime: 0,
      endpoints: 5,
      project: 'Analytics Pipeline'
    },
    {
      id: 4,
      name: 'Stripe Payments API',
      description: 'Payment processing and transactions',
      baseUrl: 'https://api.stripe.com/v1',
      authType: 'bearer',
      status: 'connected',
      lastTested: '30 minutes ago',
      responseTime: 98,
      endpoints: 15,
      project: 'Payment Gateway'
    },
    {
      id: 5,
      name: 'Twitter API v2',
      description: 'Social media posts and analytics',
      baseUrl: 'https://api.twitter.com/2',
      authType: 'bearer',
      status: 'connected',
      lastTested: '3 hours ago',
      responseTime: 320,
      endpoints: 6,
      project: 'Social Media Analytics'
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [selectedApi, setSelectedApi] = useState(null);
  const [testingApi, setTestingApi] = useState(null);
  const [showEndpointsModal, setShowEndpointsModal] = useState(false);

  const handleTestApi = async (id) => {
    setTestingApi(id);
    setTimeout(() => {
      setApis(apis.map(api => 
        api.id === id 
          ? { ...api, status: 'connected', lastTested: 'Just now', responseTime: Math.floor(Math.random() * 200) + 50 }
          : api
      ));
      setTestingApi(null);
    }, 2000);
  };

  const handleDeleteApi = (id) => {
    if (window.confirm('Are you sure you want to delete this API configuration?')) {
      setApis(apis.filter(a => a.id !== id));
    }
  };

  const getAuthIcon = (type) => {
    const icons = {
      'bearer': '🔑',
      'api-key': '🗝️',
      'oauth2': '🔐',
      'basic': '👤',
      'none': '🔓'
    };
    return icons[type] || '🔒';
  };

  const sampleEndpoints = [
    { method: 'GET', path: '/products', description: 'List all products', status: 'active' },
    { method: 'POST', path: '/products', description: 'Create new product', status: 'active' },
    { method: 'GET', path: '/orders', description: 'Fetch orders', status: 'active' },
    { method: 'PUT', path: '/orders/:id', description: 'Update order', status: 'active' },
    { method: 'DELETE', path: '/products/:id', description: 'Delete product', status: 'inactive' },
    { method: 'GET', path: '/customers', description: 'List customers', status: 'active' },
    { method: 'POST', path: '/webhooks', description: 'Register webhook', status: 'active' },
    { method: 'GET', path: '/inventory', description: 'Check inventory', status: 'active' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <Navigation />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">API Configurations</h2>
            <p className="text-gray-600 mt-1">Manage your external API connections</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="mt-4 md:mt-0 btn-primary flex items-center shadow-lg hover:shadow-xl"
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Add API
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total APIs</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{apis.length}</p>
              </div>
              <div className="text-3xl">🔌</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Connected</p>
                <p className="text-2xl font-bold text-green-600 mt-1">
                  {apis.filter(a => a.status === 'connected').length}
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
                  {apis.filter(a => a.status === 'error').length}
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
                  {Math.round(apis.filter(a => a.responseTime > 0).reduce((acc, a) => acc + a.responseTime, 0) / apis.filter(a => a.responseTime > 0).length)}ms
                </p>
              </div>
              <div className="text-3xl">⚡</div>
            </div>
          </div>
        </div>

        {/* API Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {apis.map((api) => (
            <div 
              key={api.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start space-x-3 flex-1">
                    <div className="text-4xl">{getAuthIcon(api.authType)}</div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">{api.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">{api.description}</p>
                      <p className="text-xs text-gray-500 mt-2 font-mono truncate">{api.baseUrl}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 text-xs font-medium rounded-full ml-2 ${
                    api.status === 'connected' ? 'bg-green-100 text-green-800' :
                    api.status === 'error' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {api.status}
                  </span>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Auth Type</p>
                      <p className="text-sm font-semibold text-gray-900 capitalize">{api.authType}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Endpoints</p>
                      <p className="text-sm font-semibold text-gray-900">{api.endpoints}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Response</p>
                      <p className="text-sm font-semibold text-gray-900">{api.responseTime}ms</p>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-xs text-gray-600 mb-2">Project</p>
                  <div className="flex items-center space-x-2">
                    <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
                      {api.project}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <span className="text-xs text-gray-500">
                    Last tested: {api.lastTested}
                  </span>
                  <div className="flex items-center space-x-2">
                    <button 
                      onClick={() => {
                        setSelectedApi(api);
                        setShowEndpointsModal(true);
                      }}
                      className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
                    >
                      Endpoints
                    </button>
                    <button 
                      onClick={() => handleTestApi(api.id)}
                      disabled={testingApi === api.id}
                      className="px-3 py-1.5 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors text-sm font-medium disabled:opacity-50"
                    >
                      {testingApi === api.id ? (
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
                        setSelectedApi(api);
                        setShowModal(true);
                      }}
                      className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => handleDeleteApi(api.id)}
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

        {apis.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="text-6xl mb-4">🔌</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No API configurations</h3>
            <p className="text-gray-500 mb-4">Add your first API to start integrating external services</p>
            <button onClick={() => setShowModal(true)} className="btn-primary">
              Add API
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit API Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">
                {selectedApi ? 'Edit API Configuration' : 'Add API Configuration'}
              </h3>
              <button 
                onClick={() => {
                  setShowModal(false);
                  setSelectedApi(null);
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">API Name</label>
                  <input
                    type="text"
                    defaultValue={selectedApi?.name}
                    className="input-primary"
                    placeholder="Shopify Store API"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <input
                    type="text"
                    defaultValue={selectedApi?.description}
                    className="input-primary"
                    placeholder="E-commerce product and order data"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Base URL</label>
                  <input
                    type="url"
                    defaultValue={selectedApi?.baseUrl}
                    className="input-primary"
                    placeholder="https://api.example.com/v1"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Select Project</label>
                  <select className="input-primary">
                    <option value="">Choose a project</option>
                    <option value="1">E-commerce Integration</option>
                    <option value="2">CRM Sync</option>
                    <option value="3">Analytics Pipeline</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Authentication Type</label>
                  <select defaultValue={selectedApi?.authType} className="input-primary">
                    <option value="none">None</option>
                    <option value="bearer">Bearer Token</option>
                    <option value="api-key">API Key</option>
                    <option value="basic">Basic Auth</option>
                    <option value="oauth2">OAuth 2.0</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">API Token / Key</label>
                  <input
                    type="password"
                    className="input-primary"
                    placeholder="Enter your API key or token"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Custom Headers (Optional)</label>
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" className="input-primary" placeholder="Header name" />
                      <input type="text" className="input-primary" placeholder="Header value" />
                    </div>
                    <button type="button" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                      + Add Header
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button type="button" className="flex-1 btn-secondary">
                  Test Connection
                </button>
                <button type="submit" className="flex-1 btn-primary">
                  {selectedApi ? 'Update API' : 'Add API'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Endpoints Modal */}
      {showEndpointsModal && selectedApi && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{selectedApi.name}</h3>
                <p className="text-sm text-gray-600 mt-1">API Endpoints</p>
              </div>
              <button 
                onClick={() => {
                  setShowEndpointsModal(false);
                  setSelectedApi(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-2">
              {sampleEndpoints.map((endpoint, index) => (
                <div 
                  key={index}
                  className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 flex-1">
                      <span className={`px-3 py-1 rounded-lg text-xs font-bold ${
                        endpoint.method === 'GET' ? 'bg-green-100 text-green-800' :
                        endpoint.method === 'POST' ? 'bg-blue-100 text-blue-800' :
                        endpoint.method === 'PUT' ? 'bg-yellow-100 text-yellow-800' :
                        endpoint.method === 'PATCH' ? 'bg-purple-100 text-purple-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {endpoint.method}
                      </span>
                      <div className="flex-1">
                        <p className="font-mono text-sm font-semibold text-gray-900">{endpoint.path}</p>
                        <p className="text-xs text-gray-600 mt-1">{endpoint.description}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      endpoint.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {endpoint.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end space-x-3 pt-6 mt-6 border-t border-gray-200">
              <button className="btn-secondary">Close</button>
              <button className="btn-primary">+ Add Endpoint</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default APIs;
