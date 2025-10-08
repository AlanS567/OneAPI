import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';

// Auth components
import Login from './pages/Login';
import Signup from './pages/Signup';
import ProtectedRoute from './components/ProtectedRoute';

// Protected pages
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import APIs from './pages/APIs';
import Databases from './pages/Databases';
import Mappings from './pages/Mappings';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        {/* Protected Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/projects" element={
          <ProtectedRoute>
            <Projects />
          </ProtectedRoute>
        } />
        <Route path="/apis" element={
          <ProtectedRoute>
            <APIs />
          </ProtectedRoute>
        } />
        <Route path="/databases" element={
          <ProtectedRoute>
            <Databases />
          </ProtectedRoute>
        } />
        <Route path="/mappings" element={
          <ProtectedRoute>
            <Mappings />
          </ProtectedRoute>
        } />
        
        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
