import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';

const VisualMapping = () => {
  const canvasRef = useRef(null);
  const [selectedMapping, setSelectedMapping] = useState(null);
  const [connections, setConnections] = useState([]);
  const [dragging, setDragging] = useState(null);

  // Sample API fields
  const [apiFields] = useState([
    { id: 'api1', name: 'order_id', type: 'integer', description: 'Unique order identifier' },
    { id: 'api2', name: 'customer_email', type: 'string', description: 'Customer email address' },
    { id: 'api3', name: 'total_price', type: 'decimal', description: 'Total order amount' },
    { id: 'api4', name: 'created_at', type: 'timestamp', description: 'Order creation date' },
    { id: 'api5', name: 'customer_name', type: 'string', description: 'Customer full name' },
    { id: 'api6', name: 'order_status', type: 'string', description: 'Current order status' },
    { id: 'api7', name: 'shipping_address', type: 'json', description: 'Shipping details' },
    { id: 'api8', name: 'items', type: 'array', description: 'Order line items' },
  ]);

  // Sample DB columns
  const [dbColumns] = useState([
    { id: 'db1', name: 'id', type: 'integer', description: 'Primary key' },
    { id: 'db2', name: 'email', type: 'varchar', description: 'Email address' },
    { id: 'db3', name: 'amount', type: 'decimal', description: 'Order total' },
    { id: 'db4', name: 'order_date', type: 'timestamp', description: 'Creation timestamp' },
    { id: 'db5', name: 'customer', type: 'varchar', description: 'Customer name' },
    { id: 'db6', name: 'status', type: 'varchar', description: 'Order status' },
    { id: 'db7', name: 'address_json', type: 'text', description: 'Shipping info' },
    { id: 'db8', name: 'line_items', type: 'text', description: 'Order items' },
  ]);

  // Pre-mapped connections
  useEffect(() => {
    setConnections([
      { from: 'api1', to: 'db1', confidence: 95 },
      { from: 'api2', to: 'db2', confidence: 98 },
      { from: 'api3', to: 'db3', confidence: 90 },
      { from: 'api4', to: 'db4', confidence: 100 },
    ]);
  }, []);

  const handleDragStart = (field, side) => {
    setDragging({ field, side });
  };

  const handleDragEnd = () => {
    setDragging(null);
  };

  const handleDrop = (targetField, targetSide) => {
    if (!dragging || dragging.side === targetSide) {
      setDragging(null);
      return;
    }

    const fromField = dragging.side === 'api' ? dragging.field.id : targetField.id;
    const toField = dragging.side === 'api' ? targetField.id : dragging.field.id;

    // Check if connection already exists
    const exists = connections.some(c => c.from === fromField && c.to === toField);
    if (!exists) {
      setConnections([...connections, { from: fromField, to: toField, confidence: 85 }]);
    }

    setDragging(null);
  };

  const handleRemoveConnection = (from, to) => {
    setConnections(connections.filter(c => !(c.from === from && c.to === to)));
  };

  const isConnected = (apiId, dbId) => {
    return connections.some(c => c.from === apiId && c.to === dbId);
  };

  const getConnection = (apiId, dbId) => {
    return connections.find(c => c.from === apiId && c.to === dbId);
  };

  // Draw SVG lines
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width;
    canvas.height = rect.height;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    connections.forEach(conn => {
      const fromElement = document.getElementById(conn.from);
      const toElement = document.getElementById(conn.to);

      if (fromElement && toElement) {
        const fromRect = fromElement.getBoundingClientRect();
        const toRect = toElement.getBoundingClientRect();
        const canvasRect = canvas.getBoundingClientRect();

        const fromX = fromRect.right - canvasRect.left;
        const fromY = fromRect.top + fromRect.height / 2 - canvasRect.top;
        const toX = toRect.left - canvasRect.left;
        const toY = toRect.top + toRect.height / 2 - canvasRect.top;

        // Draw curved line
        ctx.beginPath();
        ctx.moveTo(fromX, fromY);
        
        const cpX1 = fromX + (toX - fromX) / 3;
        const cpX2 = fromX + (toX - fromX) * 2 / 3;
        
        ctx.bezierCurveTo(cpX1, fromY, cpX2, toY, toX, toY);
        
        // Color based on confidence
        const confidence = conn.confidence;
        if (confidence >= 90) {
          ctx.strokeStyle = '#10b981'; // green
        } else if (confidence >= 70) {
          ctx.strokeStyle = '#667eea'; // blue
        } else {
          ctx.strokeStyle = '#f59e0b'; // yellow
        }
        
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw arrow
        const angle = Math.atan2(toY - fromY, toX - fromX);
        const arrowLength = 10;
        ctx.beginPath();
        ctx.moveTo(toX, toY);
        ctx.lineTo(
          toX - arrowLength * Math.cos(angle - Math.PI / 6),
          toY - arrowLength * Math.sin(angle - Math.PI / 6)
        );
        ctx.moveTo(toX, toY);
        ctx.lineTo(
          toX - arrowLength * Math.cos(angle + Math.PI / 6),
          toY - arrowLength * Math.sin(angle + Math.PI / 6)
        );
        ctx.stroke();
      }
    });
  }, [connections]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link to="/dashboard" className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg">
                  🔌
                </div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent">
                  API Portal
                </h1>
              </Link>
              
              <div className="hidden md:flex space-x-1">
                <Link to="/dashboard" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg font-medium transition-colors">
                  Dashboard
                </Link>
                <Link to="/projects" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg font-medium transition-colors">
                  Projects
                </Link>
                <Link to="/apis" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg font-medium transition-colors">
                  APIs
                </Link>
                <Link to="/databases" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg font-medium transition-colors">
                  Databases
                </Link>
                <Link to="/mappings" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg font-medium transition-colors">
                  Mappings
                </Link>
                <Link to="/visual-mapping" className="px-4 py-2 bg-primary-50 text-primary-700 rounded-lg font-medium">
                  Visual
                </Link>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold shadow-lg cursor-pointer">
                JD
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Visual Field Mapping</h2>
          <p className="text-gray-600 mt-1">Drag and drop to connect API fields with database columns</p>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start space-x-3">
            <svg className="w-6 h-6 text-blue-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="font-medium text-blue-900">How to use:</p>
              <ul className="text-sm text-blue-800 mt-2 space-y-1">
                <li>• Drag from API field (left) to Database column (right) to create mapping</li>
                <li>• Click the ✕ button on a connection to remove it</li>
                <li>• Green lines = High confidence (90%+), Blue = Good (70-89%), Yellow = Low (&lt;70%)</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Mapping Area */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-200 p-6 relative" style={{ minHeight: '600px' }}>
          
          {/* Canvas for drawing lines */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 pointer-events-none"
            style={{ width: '100%', height: '100%' }}
          />

          <div className="grid grid-cols-2 gap-8 relative z-10">
            
            {/* API Fields (Left) */}
            <div>
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-4 mb-4 shadow-md">
                <div className="flex items-center space-x-3">
                  <span className="text-3xl">🔌</span>
                  <div>
                    <h3 className="text-lg font-bold">API Fields</h3>
                    <p className="text-sm text-blue-100">Shopify Orders API</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {apiFields.map((field) => (
                  <div
                    key={field.id}
                    id={field.id}
                    draggable
                    onDragStart={() => handleDragStart(field, 'api')}
                    onDragEnd={handleDragEnd}
                    className={`p-4 rounded-lg border-2 transition-all cursor-move ${
                      dragging?.field?.id === field.id
                        ? 'border-blue-500 bg-blue-50 shadow-lg scale-105'
                        : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-sm font-bold text-blue-900">{field.name}</span>
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                            {field.type}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">{field.description}</p>
                      </div>
                      <div className="ml-3">
                        <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* DB Columns (Right) */}
            <div>
              <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg p-4 mb-4 shadow-md">
                <div className="flex items-center space-x-3">
                  <span className="text-3xl">🗄️</span>
                  <div>
                    <h3 className="text-lg font-bold">Database Columns</h3>
                    <p className="text-sm text-green-100">orders table (MySQL)</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {dbColumns.map((column) => {
                  const conn = apiFields.find(api => isConnected(api.id, column.id));
                  const connection = conn ? getConnection(conn.id, column.id) : null;

                  return (
                    <div
                      key={column.id}
                      id={column.id}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDrop(column, 'db')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        isConnected(apiFields.find(a => true)?.id, column.id)
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 bg-white hover:border-green-300 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="ml-3">
                          <div className="w-4 h-4 rounded-full bg-green-500"></div>
                        </div>
                        <div className="flex-1 ml-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <span className="font-mono text-sm font-bold text-green-900">{column.name}</span>
                              <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs font-medium">
                                {column.type}
                              </span>
                            </div>
                            {connection && (
                              <button
                                onClick={() => handleRemoveConnection(conn.id, column.id)}
                                className="ml-2 p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            )}
                          </div>
                          <div className="flex items-center justify-between mt-1">
                            <p className="text-xs text-gray-600">{column.description}</p>
                            {connection && (
                              <span className="text-xs font-semibold text-green-600">
                                {connection.confidence}% match
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Fields</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{apiFields.length}</p>
              </div>
              <div className="text-3xl">📋</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Mapped</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{connections.length}</p>
              </div>
              <div className="text-3xl">✅</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Unmapped</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">{apiFields.length - connections.length}</p>
              </div>
              <div className="text-3xl">⚠️</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completion</p>
                <p className="text-2xl font-bold text-primary-600 mt-1">
                  {Math.round((connections.length / apiFields.length) * 100)}%
                </p>
              </div>
              <div className="text-3xl">📊</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex justify-end space-x-3">
          <button className="btn-secondary">Reset All</button>
          <button className="btn-primary">🤖 Auto-Map with AI</button>
          <button className="btn-primary">Save Mapping</button>
        </div>
      </div>
    </div>
  );
};

export default VisualMapping;
