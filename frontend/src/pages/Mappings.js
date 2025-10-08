import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navigation from '../components/Navigation';

const Mappings = () => {
  const canvasRef = useRef(null);
  const [view, setView] = useState('visual'); // 'visual' or 'list'
  const [selectedConnection, setSelectedConnection] = useState(null);
  const [showConfigPanel, setShowConfigPanel] = useState(false);
  const [dragging, setDragging] = useState(null);

  // Sample data
  const [apiFields] = useState([
    { id: 'api1', name: 'order_id', type: 'integer', description: 'Unique order identifier', sample: '12345' },
    { id: 'api2', name: 'customer_email', type: 'string', description: 'Customer email', sample: 'john@example.com' },
    { id: 'api3', name: 'total_price', type: 'decimal', description: 'Total amount', sample: '299.99' },
    { id: 'api4', name: 'created_at', type: 'timestamp', description: 'Order date', sample: '2024-01-15T10:30:00Z' },
    { id: 'api5', name: 'customer_name', type: 'string', description: 'Customer name', sample: 'John Doe' },
    { id: 'api6', name: 'order_status', type: 'string', description: 'Order status', sample: 'completed' },
    { id: 'api7', name: 'shipping_address', type: 'json', description: 'Shipping info', sample: '{"street": "123"}' },
    { id: 'api8', name: 'items_count', type: 'integer', description: 'Item count', sample: '3' },
  ]);

  const [dbColumns] = useState([
    { id: 'db1', name: 'id', type: 'INT', description: 'Primary key', nullable: false },
    { id: 'db2', name: 'email', type: 'VARCHAR(255)', description: 'Email', nullable: false },
    { id: 'db3', name: 'amount', type: 'DECIMAL(10,2)', description: 'Total', nullable: false },
    { id: 'db4', name: 'order_date', type: 'DATETIME', description: 'Date', nullable: false },
    { id: 'db5', name: 'customer', type: 'VARCHAR(100)', description: 'Name', nullable: true },
    { id: 'db6', name: 'status', type: 'VARCHAR(50)', description: 'Status', nullable: false },
    { id: 'db7', name: 'address_json', type: 'TEXT', description: 'Address', nullable: true },
    { id: 'db8', name: 'item_count', type: 'INT', description: 'Count', nullable: true },
  ]);

  const [connections, setConnections] = useState([
    { 
      id: 'c1', from: 'api1', to: 'db1', confidence: 95,
      transformation: 'none', defaultValue: '', nullHandling: 'skip', validated: true
    },
    { 
      id: 'c2', from: 'api2', to: 'db2', confidence: 98,
      transformation: 'lowercase', defaultValue: '', nullHandling: 'skip', validated: true
    },
    { 
      id: 'c3', from: 'api3', to: 'db3', confidence: 90,
      transformation: 'round(2)', defaultValue: '0.00', nullHandling: 'default', validated: true
    },
    { 
      id: 'c4', from: 'api4', to: 'db4', confidence: 100,
      transformation: 'parseDate', defaultValue: '', nullHandling: 'skip', validated: true
    },
  ]);

  const handleDrop = (targetField, targetSide) => {
    if (!dragging || dragging.side === targetSide) {
      setDragging(null);
      return;
    }

    const fromField = dragging.side === 'api' ? dragging.field.id : targetField.id;
    const toField = dragging.side === 'api' ? targetField.id : dragging.field.id;

    const exists = connections.some(c => c.from === fromField && c.to === toField);
    if (!exists) {
      const newConnection = {
        id: `c${connections.length + 1}`,
        from: fromField, to: toField, confidence: 85,
        transformation: 'none', defaultValue: '', nullHandling: 'skip', validated: false
      };
      setConnections([...connections, newConnection]);
      setSelectedConnection(newConnection);
      setShowConfigPanel(true);
    }
    setDragging(null);
  };

  const handleRemoveConnection = (connectionId) => {
    if (window.confirm('Remove this mapping?')) {
      setConnections(connections.filter(c => c.id !== connectionId));
      setShowConfigPanel(false);
      setSelectedConnection(null);
    }
  };

  const handleUpdateConnection = (updates) => {
    setConnections(connections.map(c => 
      c.id === selectedConnection.id ? { ...c, ...updates } : c
    ));
    setSelectedConnection({ ...selectedConnection, ...updates });
  };

  // Draw lines
  useEffect(() => {
    if (view !== 'visual') return;
    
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

        const isSelected = selectedConnection?.id === conn.id;

        ctx.beginPath();
        ctx.moveTo(fromX, fromY);
        const cpX1 = fromX + (toX - fromX) / 3;
        const cpX2 = fromX + (toX - fromX) * 2 / 3;
        ctx.bezierCurveTo(cpX1, fromY, cpX2, toY, toX, toY);
        
        if (!conn.validated) {
          ctx.strokeStyle = '#f59e0b';
        } else if (conn.confidence >= 90) {
          ctx.strokeStyle = '#10b981';
        } else if (conn.confidence >= 70) {
          ctx.strokeStyle = '#667eea';
        } else {
          ctx.strokeStyle = '#ef4444';
        }
        
        ctx.lineWidth = isSelected ? 4 : 2;
        if (isSelected) {
          ctx.shadowColor = ctx.strokeStyle;
          ctx.shadowBlur = 10;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Arrow
        const angle = Math.atan2(toY - fromY, toX - fromX);
        const arrowLength = 12;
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

        // Config button
        const midX = (fromX + toX) / 2;
        const midY = (fromY + toY) / 2;
        
        ctx.fillStyle = isSelected ? ctx.strokeStyle : '#6b7280';
        ctx.beginPath();
        ctx.arc(midX, midY, 8, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'white';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚙', midX, midY);
      }
    });
  }, [connections, view, selectedConnection]);

  // Handle canvas clicks
  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (const conn of connections) {
      const fromElement = document.getElementById(conn.from);
      const toElement = document.getElementById(conn.to);

      if (fromElement && toElement) {
        const fromRect = fromElement.getBoundingClientRect();
        const toRect = toElement.getBoundingClientRect();

        const fromX = fromRect.right - rect.left;
        const fromY = fromRect.top + fromRect.height / 2 - rect.top;
        const toX = toRect.left - rect.left;
        const toY = toRect.top + toRect.height / 2 - rect.top;

        const midX = (fromX + toX) / 2;
        const midY = (fromY + toY) / 2;

        const distance = Math.sqrt(Math.pow(x - midX, 2) + Math.pow(y - midY, 2));
        
        if (distance < 12) {
          setSelectedConnection(conn);
          setShowConfigPanel(true);
          return;
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <Navigation />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Field Mappings</h2>
            <p className="text-gray-600 mt-1">Shopify Orders API → MySQL orders table</p>
          </div>
          
          <div className="flex items-center space-x-3 mt-4 md:mt-0">
            <div className="flex items-center space-x-2 bg-white rounded-lg border border-gray-200 p-1">
              <button
                onClick={() => setView('visual')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  view === 'visual' ? 'bg-primary-500 text-white' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                🎨 Visual
              </button>
              <button
                onClick={() => setView('list')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  view === 'list' ? 'bg-primary-500 text-white' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                📋 List
              </button>
            </div>
            
            <button className="btn-primary shadow-lg">
              🤖 Auto-Map with AI
            </button>
          </div>
        </div>

        {/* Visual View */}
        {view === 'visual' && (
          <>
            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-3">
                <svg className="w-6 h-6 text-blue-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <div className="flex-1">
                  <p className="font-medium text-blue-900 mb-2">How to use:</p>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• <strong>Create:</strong> Drag API field to DB column</li>
                    <li>• <strong>Configure:</strong> Click ⚙ on connection line</li>
                    <li>• <strong>Colors:</strong> 🟢 Validated | 🔵 Good | 🟡 Needs validation | 🔴 Low confidence</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Mapping Area */}
            <div className="bg-white rounded-xl shadow-lg border-2 border-gray-200 p-6 relative" style={{ minHeight: '700px' }}>
              
              <canvas
                ref={canvasRef}
                onClick={handleCanvasClick}
                className="absolute inset-0 cursor-pointer"
                style={{ width: '100%', height: '100%' }}
              />

              <div className="grid grid-cols-12 gap-4 relative z-10">
                
                {/* API Fields */}
                <div className="col-span-5">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-4 mb-4 shadow-md sticky top-0">
                    <div className="flex items-center space-x-3">
                      <span className="text-3xl">🔌</span>
                      <div>
                        <h3 className="text-lg font-bold">API Fields</h3>
                        <p className="text-sm text-blue-100">Shopify Orders</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {apiFields.map((field) => {
                      const hasConnection = connections.some(c => c.from === field.id);
                      
                      return (
                        <div
                          key={field.id}
                          id={field.id}
                          draggable
                          onDragStart={() => setDragging({ field, side: 'api' })}
                          onDragEnd={() => setDragging(null)}
                          className={`p-3 rounded-lg border-2 transition-all cursor-move ${
                            dragging?.field?.id === field.id
                              ? 'border-blue-500 bg-blue-50 shadow-lg scale-105'
                              : hasConnection
                              ? 'border-blue-300 bg-blue-50'
                              : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <span className="font-mono text-sm font-bold text-blue-900">{field.name}</span>
                                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                                  {field.type}
                                </span>
                              </div>
                              <p className="text-xs text-gray-600">{field.description}</p>
                            </div>
                            <div className={`w-3 h-3 rounded-full ${hasConnection ? 'bg-blue-500' : 'bg-gray-300'}`}></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="col-span-2"></div>

                {/* DB Columns */}
                <div className="col-span-5">
                  <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg p-4 mb-4 shadow-md sticky top-0">
                    <div className="flex items-center space-x-3">
                      <span className="text-3xl">🗄️</span>
                      <div>
                        <h3 className="text-lg font-bold">Database Columns</h3>
                        <p className="text-sm text-green-100">MySQL orders table</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {dbColumns.map((column) => {
                      const hasConnection = connections.some(c => c.to === column.id);

                      return (
                        <div
                          key={column.id}
                          id={column.id}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => handleDrop(column, 'db')}
                          className={`p-3 rounded-lg border-2 transition-all ${
                            hasConnection
                              ? 'border-green-300 bg-green-50'
                              : 'border-gray-200 bg-white hover:border-green-300 hover:shadow-md'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className={`w-3 h-3 rounded-full ${hasConnection ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                            <div className="flex-1 ml-3">
                              <div className="flex items-center space-x-2 mb-1">
                                <span className="font-mono text-sm font-bold text-green-900">{column.name}</span>
                                <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs font-medium">
                                  {column.type}
                                </span>
                                {!column.nullable && (
                                  <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs">Required</span>
                                )}
                              </div>
                              <p className="text-xs text-gray-600">{column.description}</p>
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
            <div className="mt-6 grid grid-cols-1 md:grid-cols-5 gap-4">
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
                    <p className="text-sm text-gray-600">Validated</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">
                      {connections.filter(c => c.validated).length}
                    </p>
                  </div>
                  <div className="text-3xl">🔍</div>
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
          </>
        )}

        {/* List View */}
        {view === 'list' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">API Field</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">→</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">DB Column</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Transform</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Confidence</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {connections.map((conn) => {
                  const apiField = apiFields.find(f => f.id === conn.from);
                  const dbCol = dbColumns.find(c => c.id === conn.to);
                  
                  return (
                    <tr key={conn.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-mono text-sm font-semibold text-blue-900">{apiField?.name}</p>
                          <p className="text-xs text-gray-500">{apiField?.type}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center text-2xl">→</td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-mono text-sm font-semibold text-green-900">{dbCol?.name}</p>
                          <p className="text-xs text-gray-500">{dbCol?.type}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium">
                          {conn.transformation}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                            <div 
                              className={`h-2 rounded-full ${
                                conn.confidence >= 90 ? 'bg-green-500' :
                                conn.confidence >= 70 ? 'bg-blue-500' : 'bg-yellow-500'
                              }`}
                              style={{ width: `${conn.confidence}%` }}
                            ></div>
                          </div>
                          <span className="text-xs font-semibold">{conn.confidence}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => {
                            setSelectedConnection(conn);
                            setShowConfigPanel(true);
                          }}
                          className="text-primary-600 hover:text-primary-900 mr-3 text-sm font-medium"
                        >
                          Configure
                        </button>
                        <button 
                          onClick={() => handleRemoveConnection(conn.id)}
                          className="text-red-600 hover:text-red-900 text-sm font-medium"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex justify-end space-x-3">
          <button className="btn-secondary">Test with Sample Data</button>
          <button className="btn-primary">Save All Mappings</button>
        </div>
      </div>

      {/* Config Panel */}
      {showConfigPanel && selectedConnection && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end" onClick={() => setShowConfigPanel(false)}>
          <div 
            className="bg-white w-full max-w-md h-full shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Connection Config</h3>
                  <p className="text-sm text-gray-600 mt-1">Customize mapping behavior</p>
                </div>
                <button onClick={() => setShowConfigPanel(false)} className="text-gray-400 hover:text-gray-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-xs text-blue-600 font-medium mb-1">FROM</p>
                    <p className="font-mono text-sm font-bold text-blue-900">
                      {apiFields.find(f => f.id === selectedConnection.from)?.name}
                    </p>
                  </div>
                  <div className="text-2xl">→</div>
                  <div className="text-right">
                    <p className="text-xs text-green-600 font-medium mb-1">TO</p>
                    <p className="font-mono text-sm font-bold text-green-900">
                      {dbColumns.find(c => c.id === selectedConnection.to)?.name}
                    </p>
                  </div>
                </div>
                
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-gray-700">Confidence</span>
                    <span className="text-sm font-bold">{selectedConnection.confidence}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        selectedConnection.confidence >= 90 ? 'bg-green-500' :
                        selectedConnection.confidence >= 70 ? 'bg-blue-500' : 'bg-yellow-500'
                      }`}
                      style={{ width: `${selectedConnection.confidence}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Transformation</label>
                <select 
                  value={selectedConnection.transformation}
                  onChange={(e) => handleUpdateConnection({ transformation: e.target.value })}
                  className="input-primary"
                >
                  <option value="none">None</option>
                  <option value="uppercase">Uppercase</option>
                  <option value="lowercase">Lowercase</option>
                  <option value="trim">Trim whitespace</option>
                  <option value="round(2)">Round to 2 decimals</option>
                  <option value="parseDate">Parse to Date</option>
                  <option value="toString">Convert to String</option>
                  <option value="toNumber">Convert to Number</option>
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Default Value</label>
                <input
                  type="text"
                  value={selectedConnection.defaultValue}
                  onChange={(e) => handleUpdateConnection({ defaultValue: e.target.value })}
                  className="input-primary"
                  placeholder="Enter default..."
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Null Handling</label>
                <div className="space-y-2">
                  {['skip', 'default', 'null'].map(option => (
                    <label key={option} className="flex items-center p-3 bg-gray-50 rounded-lg border-2 border-gray-200 cursor-pointer hover:bg-gray-100">
                      <input
                        type="radio"
                        name="nullHandling"
                        value={option}
                        checked={selectedConnection.nullHandling === option}
                        onChange={(e) => handleUpdateConnection({ nullHandling: e.target.value })}
                        className="mr-3"
                      />
                      <span className="text-sm font-medium text-gray-900 capitalize">{option}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label className="flex items-center">
                  <input 
                    type="checkbox"
                    checked={selectedConnection.validated}
                    onChange={(e) => handleUpdateConnection({ validated: e.target.checked })}
                    className="rounded border-gray-300 text-primary-600 mr-3"
                  />
                  <span className="text-sm font-medium">Mark as Validated</span>
                </label>
              </div>

              <div className="space-y-3 pt-6 border-t">
                <button onClick={() => alert('Test completed!')} className="w-full btn-secondary">
                  🧪 Test with Sample
                </button>
                <button onClick={() => handleRemoveConnection(selectedConnection.id)} className="w-full px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 font-medium">
                  🗑️ Remove Mapping
                </button>
                <button onClick={() => setShowConfigPanel(false)} className="w-full btn-primary">
                  ✅ Save Config
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Mappings;
