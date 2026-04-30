# TaskFlow - Backend API

REST API for the TaskFlow task management application. Built with Node.js, Express and SQL Server.

## Tech Stack
- Node.js
- Express.js
- Microsoft SQL Server
- JWT for authentication
- bcrypt for password hashing

## Getting Started

first make sure you have Node.js and SQL Server installed on your machine.

1. Clone the repo and navigate to the backend folder
2. Run `npm install` to install dependencies
3. Open `setup.sql` in SQL Server Management Studio and run it to create the database and tables
4. Create a `.env` file based on `.env.example` and fill in your database credentials
5. Run `npm run dev` to start the development server

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |

### Tasks (requires auth token)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/tasks | Get all tasks |
| GET | /api/tasks/:id | Get single task |
| POST | /api/tasks | Create new task |
| PUT | /api/tasks/:id | Update task |
| PATCH | /api/tasks/:id/toggle | Toggle task completion |
| DELETE | /api/tasks/:id | Delete task |

**Note:** All task endpoints require a Bearer token in the Authorization header.

## Environment Variables
Check `.env.example` for required variables
