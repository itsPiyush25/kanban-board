# VibeFlow Kanban Board - Complete Running Instructions

This document provides comprehensive instructions for setting up, running, and using the VibeFlow Kanban Board application.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Quick Start with Docker Compose](#quick-start-with-docker-compose)
3. [Manual Setup (Backend + Frontend)](#manual-setup-backend--frontend)
4. [Development Setup](#development-setup)
5. [Application Features & Usage](#application-features--usage)
6. [API Documentation](#api-documentation)
7. [Troubleshooting](#troubleshooting)
8. [Testing](#testing)

## Prerequisites

### Option A: Docker (Recommended)
- Docker 20.10+
- Docker Compose 2.0+

### Option B: Manual Installation
- **Java 17** or higher (for backend)
- **Node.js 18+** and npm (for frontend)
- **MySQL 8.0+** or PostgreSQL (database)
- **Maven 3.8+** (for backend build)

## Quick Start with Docker Compose

This is the fastest way to get the application running.

### 1. Clone and Navigate
```bash
# Clone the repository (if not already cloned)
git clone <repository-url>
cd kanban-fullstack-project
```

### 2. Start All Services
```bash
# Build and start all containers
docker-compose up --build

# Or run in detached mode
docker-compose up -d
```

### 3. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **MySQL Database**: localhost:3306
  - Database: `vibeflow`
  - Username: `admin`
  - Password: `admin`

### 4. Verify Services are Running
```bash
# Check container status
docker-compose ps

# View logs
docker-compose logs -f
```

### 5. Stop the Application
```bash
# Stop containers
docker-compose down

# Stop and remove volumes (clears database)
docker-compose down -v
```

## Manual Setup (Backend + Frontend)

### Step 1: Database Setup

#### MySQL Setup
```sql
CREATE DATABASE vibeflow;
CREATE USER 'admin'@'localhost' IDENTIFIED BY 'admin';
GRANT ALL PRIVILEGES ON vibeflow.* TO 'admin'@'localhost';
FLUSH PRIVILEGES;
```

#### PostgreSQL Setup
```sql
CREATE DATABASE vibeflow;
CREATE USER admin WITH PASSWORD 'admin';
GRANT ALL PRIVILEGES ON DATABASE vibeflow TO admin;
```

### Step 2: Backend Setup

```bash
# Navigate to backend directory
cd vibeflow-backend

# Configure database connection (if needed)
# Edit src/main/resources/application.yml

# Build the application
./mvnw clean package

# Run the backend
java -jar target/vibeflow-backend-1.0.0.jar

# Or run with Maven
./mvnw spring-boot:run
```

**Backend will run on:** http://localhost:8080

### Step 3: Frontend Setup

```bash
# Navigate to frontend directory
cd vibeflow-frontend

# Install dependencies
npm install

# Configure API endpoint (if backend is on different port)
# Edit src/api/axios.js

# Start development server
npm run dev

# Or build for production
npm run build
npm run preview
```

**Frontend will run on:** http://localhost:3000

## Development Setup

### Backend Development
```bash
cd vibeflow-backend

# Run with hot reload (requires IDE or mvn spring-boot:run)
./mvnw spring-boot:run

# Run tests
./mvnw test

# Check code style
./mvnw checkstyle:check
```

### Frontend Development
```bash
cd vibeflow-frontend

# Install dependencies
npm install

# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Run tests
npm test
```

### Database Migrations
The application uses JPA auto-ddl. On first run, tables will be created automatically. To reset:

```bash
# Stop application
# Delete database and restart
# Or use: DROP DATABASE vibeflow; CREATE DATABASE vibeflow;
```

## Application Features & Usage

### 1. User Registration & Authentication
- Navigate to http://localhost:3000/register
- Create an account with email and password
- Login at http://localhost:3000/login
- Default test user: `admin@example.com` / `password`

### 2. Kanban Board
- **8 Columns**: Backlog, To Do, In Progress, Review, Testing, Done, Blocked, Cancelled
- **Drag & Drop**: Move tasks between columns by dragging
- **Task Creation**: Click "+ Create Task" button
- **Task Details**: Click on any task to view/edit details

### 3. Task Management
- **Create Task**: Requires title, optional description, due date, priority
- **Edit Task**: Click on task card to edit
- **Assign Task**: Click assignee icon to assign to users
- **Delete Task**: Click delete icon on task card

### 4. Assignment History
- Navigate to "History" tab in Dashboard
- Select a task from dropdown to view assignment history
- Shows who assigned tasks to whom and when
- Search functionality by assignee email

### 5. Time Tracking & Reports
- **Log Work**: Click "Log Work" on task card
- **Reports**: Navigate to "Reports" tab
- **Filter Reports**: By date range and user
- **Export**: Download reports as CSV

### 6. User Management
- **User List**: View all registered users
- **Profile**: View your profile information
- **Password Reset**: Forgot password functionality

## API Documentation

### Base URL: http://localhost:8080/api

### Authentication Endpoints
```
POST   /auth/register     - Register new user
POST   /auth/login        - Login user
POST   /auth/forgot       - Forgot password
POST   /auth/reset        - Reset password
```

### Task Endpoints
```
GET    /tasks             - Get all tasks
GET    /tasks/{id}        - Get task by ID
POST   /tasks             - Create new task
PUT    /tasks/{id}        - Update task
DELETE /tasks/{id}        - Delete task
GET    /tasks/stats       - Get task statistics
PUT    /tasks/{id}/assign - Assign task to user
GET    /tasks/{id}/history - Get assignment history
```

### User Endpoints
```
GET    /users             - Get all users
GET    /users/{id}        - Get user by ID
PUT    /users/{id}        - Update user
```

### Work Log Endpoints
```
POST   /worklogs          - Create work log
GET    /worklogs/report   - Get time report
```

### Report Endpoints
```
GET    /reports/time      - Get time tracking report
```

## Troubleshooting

### Common Issues

#### 1. Database Connection Issues
```
Error: "Connection refused" or "Cannot create connection"
```
**Solution:**
- Ensure database is running
- Check credentials in `application.yml`
- Verify database exists: `vibeflow`

#### 2. Port Already in Use
```
Error: "Port 8080 already in use"
```
**Solution:**
```bash
# Find process using port
netstat -ano | findstr :8080
# Kill process (Windows)
taskkill /PID <PID> /F
```

#### 3. Frontend Can't Connect to Backend
```
Error: "Network Error" or "Cannot connect to API"
```
**Solution:**
- Check backend is running on http://localhost:8080
- Verify CORS configuration in backend
- Check `src/api/axios.js` baseURL

#### 4. Docker Compose Issues
```
Error: "Cannot build image" or "Container fails to start"
```
**Solution:**
```bash
# Rebuild from scratch
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```

#### 5. JWT Token Issues
```
Error: "Invalid token" or "Unauthorized"
```
**Solution:**
- Clear browser localStorage
- Logout and login again
- Check token expiration in backend config

### Logs and Debugging

#### Backend Logs
```bash
# Docker
docker-compose logs -f backend

# Manual
cd vibeflow-backend
tail -f logs/application.log
```

#### Frontend Logs
- Open browser Developer Tools (F12)
- Check Console and Network tabs
- Enable debug logging in browser

#### Database Logs
```bash
# Docker MySQL logs
docker-compose logs -f db

# Connect to MySQL
docker-compose exec db mysql -u admin -padmin vibeflow
```

## Testing

### Backend Tests
```bash
cd vibeflow-backend
./mvnw test

# Run specific test class
./mvnw test -Dtest=AuthControllerTest

# Generate test coverage report
./mvnw jacoco:report
```

### Frontend Tests
```bash
cd vibeflow-frontend
npm test

# Run with coverage
npm test -- --coverage
```

### API Testing with cURL
```bash
# Register user
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'

# Get tasks (with JWT token)
curl -X GET http://localhost:8080/api/tasks \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Environment Variables

### Backend Environment Variables
```yaml
SPRING_DATASOURCE_URL: jdbc:mysql://localhost:3306/vibeflow
SPRING_DATASOURCE_USERNAME: admin
SPRING_DATASOURCE_PASSWORD: admin
JWT_SECRET: your-secret-key-here
JWT_EXPIRATION: 86400000
```

### Frontend Environment Variables
Create `.env` file in `vibeflow-frontend`:
```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_APP_NAME=VibeFlow
```

## Deployment

### Production Build
```bash
# Backend
cd vibeflow-backend
./mvnw clean package -DskipTests
# Output: target/vibeflow-backend-1.0.0.jar

# Frontend
cd vibeflow-frontend
npm run build
# Output: dist/ directory
```

### Docker Production
```bash
# Build production images
docker build -t vibeflow-backend:prod ./vibeflow-backend
docker build -t vibeflow-frontend:prod ./vibeflow-frontend

# Run with production compose
docker-compose -f docker-compose.prod.yml up -d
```

## Support

For additional support:
1. Check the `readme.md` for general information
2. Review `requirement.md` for feature specifications
3. Examine `USAGE.md` for detailed usage guide
4. Look at error logs in `vibeflow-backend/error-*.md`

## License & Credits

This is a full-stack Kanban board application built with:
- **Backend**: Spring Boot 3.2.4, Java 17, JWT Authentication
- **Frontend**: React 18, Vite, Tailwind CSS, @dnd-kit
- **Database**: MySQL/PostgreSQL with JPA/Hibernate
- **Containerization**: Docker & Docker Compose

---

*Last Updated: April 2026*  
*For the latest updates, check the repository documentation.*