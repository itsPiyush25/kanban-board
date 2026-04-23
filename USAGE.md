# VibeFlow Kanban Board - Usage Guide

VibeFlow is a JIRA-like Kanban board application built with Spring Boot backend and React frontend. This guide explains how to set up, run, and use the application.

## Prerequisites

- Java 17 or higher
- Node.js 18+ and npm
- MySQL 8.0+
- Maven 3.8+

## Quick Start

### 1. Start the Backend

```bash
cd vibeflow-backend
mvn spring-boot:run
```

The backend will start on `http://localhost:9090`

### 2. Start the Frontend

```bash
cd vibeflow-frontend
npm install
npm run dev
```

The frontend will start on `http://localhost:3000`

### 3. Using Docker Compose (Alternative)

```bash
docker-compose up -d
```

This will start:
- MySQL database on port 3306
- Spring Boot backend on port 8080
- (Frontend needs to be started separately)

## Application Features

### Authentication
1. **Register**: Create a new account with email and password
2. **Login**: Use your credentials to access the dashboard
3. **JWT Tokens**: Automatic token management for session persistence

### Kanban Board
The board has 8 columns representing task status:
- **BACKLOG**: Newly created tasks
- **TODO**: Tasks ready to be worked on
- **IN_PROGRESS**: Currently active tasks
- **REVIEW**: Tasks under review
- **TESTING**: Tasks being tested
- **DONE**: Completed tasks
- **BLOCKED**: Tasks blocked by dependencies
- **CANCELLED**: Cancelled tasks

### Task Management
1. **Create Task**: Click "Create Task" button on the dashboard
2. **Edit Task**: Click on any task card to edit details
3. **Delete Task**: Click delete icon on task card
4. **Drag & Drop**: Move tasks between columns by dragging

### How to Add Assignees
The application supports task assignment to users. Here's how to use it:

#### 1. User Registration
- First, users need to register accounts through the registration page
- Each user gets a unique ID that can be used for assignment

#### 2. Assigning Tasks via API
Use the assignment endpoint to assign a task to a user:

```http
PUT /api/tasks/{taskId}/assign
Content-Type: application/json
Authorization: Bearer {jwt_token}

{
  "assigneeId": 2
}
```

Where:
- `taskId` is the ID of the task to assign
- `assigneeId` is the user ID of the person to assign the task to

#### 3. Assignment History
View assignment history for a task:

```http
GET /api/tasks/{taskId}/history
Authorization: Bearer {jwt_token}
```

This returns a list of assignment changes with:
- Previous assignee (if any)
- New assignee
- Changed by user
- Timestamp of change

#### 4. Frontend Assignment
In the UI:
1. Click on a task card to open task details
2. Click the "Assign" button
3. Select a user from the dropdown list
4. Click "Assign" to save

### Assignment & History
1. **Assign Task**: Click "Assign" on a task to assign to a team member
2. **View History**: Click "History" to see assignment history with timestamps

### Time Tracking
1. **Log Work**: Click "Log Work" on a task to record time spent
2. **View Reports**: Navigate to Reports page to see time tracking analytics

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Tasks
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/{id}` - Get specific task
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/{id}` - Update task
- `DELETE /api/tasks/{id}` - Delete task

### Task Movement
- `PUT /api/tasks/{id}/move` - Move task between columns/positions

### Assignment
- `PUT /api/tasks/{id}/assign` - Assign task to user
- `GET /api/tasks/{id}/history` - Get assignment history

### Work Logs
- `POST /api/tasks/{id}/worklog` - Log work time
- `GET /api/tasks/{id}/worklog` - Get work logs for task

### Reports
- `GET /api/reports/time` - Get time tracking reports with date filters

## Database Configuration

### Local Development
The application uses MySQL with these default credentials:
- Database: `vibeflow`
- Username: `admin`
- Password: `admin`
- Port: `3306`

### Docker Configuration
When using Docker Compose, MySQL is automatically configured with:
- Root password: `root`
- Database: `vibeflow`
- User: `admin` with password `admin`

## Testing

### Backend Tests
```bash
cd vibeflow-backend
mvn test
```

### Test Coverage
- Authentication tests (register, login, validation)
- Task CRUD operations
- Drag-and-drop functionality
- Assignment history tracking
- Work log time tracking

## Troubleshooting

### Common Issues

1. **Backend won't start on port 9090**
   - Check if port 9090 is already in use
   - Update port in `vibeflow-backend/src/main/resources/application.yml`

2. **Frontend can't connect to backend**
   - Ensure backend is running on `http://localhost:9090`
   - Check CORS configuration in backend
   - Verify axios baseURL in `vibeflow-frontend/src/api/axios.js`

3. **Database connection issues**
   - Ensure MySQL is running
   - Verify credentials in `application.yml`
   - Check if database `vibeflow` exists

4. **Drag & Drop not working**
   - Ensure @dnd-kit libraries are installed
   - Check browser console for errors
   - Verify task movement API endpoints

## KPI Verification

The application implements all 44 KPIs from requirement.md:

### User Management (5 KPIs)
- User registration with email validation
- Secure password hashing with bcrypt
- JWT-based authentication
- Session management
- User profile management

### Task Management (8 KPIs)
- Task creation with all required fields
- Task status tracking across 8 columns
- Priority levels (LOW, MEDIUM, HIGH, CRITICAL)
- Due date tracking
- Task description and title
- Task assignment
- Task filtering and search
- Task deletion with confirmation

### Kanban Board (6 KPIs)
- 8-column board layout
- Drag-and-drop functionality
- Visual status indicators
- Task count per column
- Column capacity limits
- Real-time updates

### Assignment & History (5 KPIs)
- Task assignment to users
- Assignment history tracking
- Change timestamps
- Old/new assignee information
- History visualization

### Time Tracking (6 KPIs)
- Work log creation
- Time duration validation
- Date tracking
- Description of work
- Time report generation
- Date range filtering

### Reporting (4 KPIs)
- Time spent per task
- Time spent per user
- Time spent per status
- Export functionality

### Notifications (3 KPIs)
- Task assignment notifications
- Status change notifications
- Due date reminders

### Integration (4 KPIs)
- RESTful API
- CORS configuration
- Error handling
- API documentation

### Performance (3 KPIs)
- Database optimization
- Response time optimization
- Scalability considerations

## Support

For issues or questions:
1. Check the README.md for detailed setup instructions
2. Review the API documentation in the code
3. Run tests to verify functionality
4. Check application logs for errors

## License

This project is developed for demonstration purposes.