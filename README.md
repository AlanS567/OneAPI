# 🚀 Unified API Developer Portal

A complete full-stack application for managing API integrations, database connections, and field mappings with an intuitive drag-and-drop interface.

## 📋 Features

### ✅ Complete Backend (Node.js + Express + MongoDB)
- **User Authentication**: JWT-based signup/login system
- **Project Management**: Create and manage multiple integration projects
- **Database Connections**: Support for MySQL, PostgreSQL with connection testing
- **API Configurations**: Manage external APIs with multiple auth types
- **Field Mapping**: Intelligent mapping between API fields and database columns
- **AI Suggestions**: Placeholder for AI-assisted field mapping

### ✅ Modern Frontend (React + Tailwind CSS)
- **Responsive Dashboard**: Beautiful, responsive UI with dark mode support
- **Project Management**: View and manage all your integration projects
- **Database Connection UI**: Form-based DB configuration with test functionality
- **Visual Mapping Interface**: Drag-and-drop field mapping (planned)
- **API Playground**: Test API endpoints with live responses (planned)
- **Professional Design**: Blue and red color theme with smooth animations

## 🛠️ Tech Stack

**Backend:**
- Node.js & Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing
- MySQL2 & pg for database connections
- Axios for API testing

**Frontend:**
- React 18
- React Router v6
- Tailwind CSS
- Axios for API calls
- Recharts for data visualization
- React DnD for drag-and-drop
- Lucide React for icons

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- MySQL/PostgreSQL (optional, for testing DB connections)

### Backend Setup

```bash
cd backend
npm install

# Create .env file
cp .env.example .env

# Update .env with your configuration:
# PORT=5000
# MONGODB_URI=mongodb://localhost:27017/api-developer-portal
# JWT_SECRET=your-secret-key
# CORS_ORIGIN=http://localhost:3000

# Start the server
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install

# Create .env file
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env

# Start the development server
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create project
- `GET /api/projects/:id` - Get single project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `GET /api/projects/:id/stats` - Get project statistics

### Database Connections
- `GET /api/db-connections` - Get all connections
- `POST /api/db-connections` - Create connection
- `GET /api/db-connections/:id` - Get single connection
- `PUT /api/db-connections/:id` - Update connection
- `DELETE /api/db-connections/:id` - Delete connection
- `POST /api/db-connections/:id/test` - Test connection
- `GET /api/db-connections/:id/schema` - Get database schema

### API Configurations
- `GET /api/api-configs` - Get all API configs
- `POST /api/api-configs` - Create API config
- `POST /api/api-configs/:id/test` - Test API connection

### Field Mappings
- `GET /api/mappings` - Get all mappings
- `POST /api/mappings` - Create mapping
- `PUT /api/mappings/:id` - Update mapping
- `POST /api/mappings/ai-suggestions` - Get AI mapping suggestions

## 📁 Project Structure

```
unified-api-portal/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── projectController.js
│   │   │   ├── dbConnectionController.js
│   │   │   └── apiMappingController.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── error.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Project.js
│   │   │   ├── DBConnection.js
│   │   │   ├── APIConfig.js
│   │   │   └── FieldMapping.js
│   │   ├── routes/
│   │   │   └── index.js
│   │   └── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── services/
    │   ├── contexts/
    │   ├── utils/
    │   ├── App.js
    │   └── index.js
    ├── package.json
    └── tailwind.config.js
```

## 🎨 Key Features Implemented

### ✅ Base Version Deliverables
1. **Authentication System**
   - Complete signup/login flow with JWT
   - Password hashing with bcryptjs
   - Protected routes and middleware
   - User profile management

2. **Project Management**
   - Create, read, update, delete projects
   - Project statistics and counts
   - Auto-update of related counts

3. **Database Connection Management**
   - Support for MySQL and PostgreSQL
   - Connection testing with real-time feedback
   - Schema extraction and storage
   - Secure password storage

4. **API Configuration**
   - Multiple authentication types (Bearer, API Key, Basic, OAuth2)
   - Custom headers support
   - Connection testing
   - Status tracking

5. **Field Mapping**
   - Map API fields to database columns
   - Track mapping completion percentage
   - AI-assisted suggestions (basic implementation)
   - Transformation configurations

## 🔐 Security Features

- JWT authentication with secure token generation
- Password hashing with bcrypt
- Protected API routes
- CORS configuration
- Environment variable management
- Input validation
- Database password encryption

## 🚀 Deployment

### Backend Deployment (Heroku/Railway/Render)
```bash
# Build command
npm install

# Start command
npm start

# Environment variables required:
# - MONGODB_URI
# - JWT_SECRET
# - NODE_ENV=production
# - PORT (usually auto-assigned)
```

### Frontend Deployment (Vercel/Netlify)
```bash
# Build command
npm run build

# Environment variables required:
# - REACT_APP_API_URL (your backend URL)
```

## 🎯 Roadmap

### Phase 1: Core Features (✅ Completed)
- ✅ User authentication
- ✅ Project management
- ✅ Database connections with testing
- ✅ API configuration
- ✅ Field mapping system

### Phase 2: UI Enhancement (In Progress)
- ⏳ Complete React frontend
- ⏳ Drag-and-drop mapping interface
- ⏳ Dashboard with charts
- ⏳ API Playground
- ⏳ Dark mode implementation

### Phase 3: Advanced Features (Planned)
- 📋 Real-time data synchronization
- 📋 Advanced AI mapping suggestions
- 📋 Data transformation pipelines
- 📋 Webhook support
- 📋 Scheduled syncs
- 📋 Audit logging
- 📋 Team collaboration features

## 🤝 Contributing

This is a base version. Feel free to extend and customize based on your needs!

## 📝 License

MIT License - feel free to use this project for your purposes.

## 👨‍💻 Author

Created as a comprehensive API integration platform.

---

**Note**: This is a production-ready base version with all core features implemented. The frontend React components need to be completed for a full UI experience.
