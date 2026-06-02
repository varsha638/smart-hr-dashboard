# Smart HR & Task Management Dashboard

A full-stack **HR SaaS dashboard** built with **React, Node.js, Express.js, and MySQL**.  
The system allows an admin to manage employees, tasks, leaves, attendance, reports, and dashboard analytics. Employees can also log in and view only their own tasks, leave requests, and attendance records.

---

## Project Overview

**Smart HR & Task Management Dashboard** is a role-based HR management web application designed for companies or teams to manage daily workforce operations from one centralized dashboard.

The project includes:

- Admin login
- Employee login
- Role-based sidebar and page access
- Employee CRUD
- Task assignment and tracking
- Leave application and approval workflow
- Attendance marking and tracking
- Reports and analytics
- Dashboard with real MySQL statistics
- Global search and page-level filters
- Modern responsive UI

---

## Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| React | Frontend UI |
| JavaScript | Application logic |
| HTML | Page structure |
| CSS | Styling and responsive design |
| Vite | React project setup and dev server |
| React Router DOM | Routing and protected pages |
| Axios | API communication |
| Lucide React | Icons |
| Recharts | Reports and chart visualization |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | API server |
| MySQL | Database |
| mysql2 | MySQL connection |
| bcryptjs | Password hashing |
| JSON Web Token | Authentication token |
| dotenv | Environment variable management |
| cors | Cross-origin request handling |
| nodemon | Backend development server |

---

## Main Features

### Authentication

- Admin login
- Employee login
- JWT-based authentication
- Password hashing with bcrypt
- Protected frontend routes
- Role-based UI behavior

### Admin Features

Admin can:

- View dashboard stats
- Add, edit, delete employees
- Create, edit, delete tasks
- Assign tasks to employees
- View all leave requests
- Approve or reject leaves
- Mark, edit, delete attendance
- View reports and analytics
- Use global and page-level search

### Employee Features

Employee can:

- Log in using employee email and password
- View only assigned tasks
- Apply leave for themselves
- View their leave status
- View only their attendance records

### Dashboard Features

Dashboard shows real-time data from MySQL:

- Total employees
- Active employees
- Total tasks
- Active tasks
- Completed tasks
- Pending leaves
- Approved leaves
- Attendance rate
- Recent activities

### Reports Features

Reports page includes:

- Department-wise employee count
- Task completion rate
- Pending leave count
- Attendance rate
- Task status chart
- Leave status summary
- Attendance status summary

---

## Folder Structure

```txt
smart-hr-dashboard/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   │
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── employee.controller.js
│   │   │   ├── task.controller.js
│   │   │   ├── leave.controller.js
│   │   │   ├── attendance.controller.js
│   │   │   └── dashboard.controller.js
│   │   │
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── employee.routes.js
│   │   │   ├── task.routes.js
│   │   │   ├── leave.routes.js
│   │   │   ├── attendance.routes.js
│   │   │   └── dashboard.routes.js
│   │   │
│   │   ├── utils/
│   │   │   └── generateToken.js
│   │   │
│   │   └── server.js
│   │
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── StatCard.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Employees.jsx
│   │   │   ├── EmployeeForm.jsx
│   │   │   ├── Tasks.jsx
│   │   │   ├── TaskForm.jsx
│   │   │   ├── Leaves.jsx
│   │   │   ├── LeaveForm.jsx
│   │   │   ├── Attendance.jsx
│   │   │   ├── AttendanceForm.jsx
│   │   │   └── Reports.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── package-lock.json
│
└── README.md
```

---

## Database Design

Database name:

```sql
smart_hr_db
```

### users table

Stores login accounts.

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'manager', 'employee') DEFAULT 'employee',
  employee_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE SET NULL
);
```

### employees table

Stores employee profile information.

```sql
CREATE TABLE employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_code VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  phone VARCHAR(20),
  department VARCHAR(100),
  position VARCHAR(100),
  salary DECIMAL(10,2),
  status ENUM('active', 'inactive') DEFAULT 'active',
  joining_date DATE,
  profile_image VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### tasks table

Stores assigned tasks.

```sql
CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  assigned_to INT,
  priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
  status ENUM('todo', 'in_progress', 'review', 'completed') DEFAULT 'todo',
  deadline DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (assigned_to) REFERENCES employees(id) ON DELETE SET NULL
);
```

### leaves table

Stores employee leave requests.

```sql
CREATE TABLE leaves (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  leave_type VARCHAR(50),
  start_date DATE,
  end_date DATE,
  reason TEXT,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);
```

### attendance table

Stores daily attendance records.

```sql
CREATE TABLE attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  attendance_date DATE NOT NULL,
  status ENUM('present', 'absent', 'late') DEFAULT 'present',
  check_in TIME,
  check_out TIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);
```

---

## Installation and Setup

### Prerequisites

Install these before running the project:

- Node.js
- npm
- MySQL Server
- MySQL Workbench
- VS Code

---

## Backend Setup

Go to backend folder:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create `.env` file in the backend folder.

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=smart_hr_db

JWT_SECRET=your_jwt_secret_key
```

Start backend server:

```bash
npm run dev
```

Backend runs on:

```txt
http://localhost:5000
```

Test backend:

```txt
http://localhost:5000
```

Expected response:

```txt
Smart HR Backend API is running...
```

Test database connection:

```txt
http://localhost:5000/api/test-db
```

Expected response:

```json
{
  "success": true,
  "message": "Database connected successfully",
  "result": 2
}
```

---

## Frontend Setup

Go to frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start frontend:

```bash
npm run dev
```

Frontend runs on:

```txt
http://localhost:5173
```

---

## Environment File Example

Create this file in backend:

```txt
backend/.env.example
```

Content:

```env
# Server Configuration
PORT=5000

# MySQL Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=smart_hr_db

# JWT Secret Key
JWT_SECRET=your_jwt_secret_key
```

Do not upload the real `.env` file to GitHub.

---

## Default Login Details

### Admin Login

```txt
Email: admin@smarthr.com
Password: Admin@123
```

### Employee Login

For employees:

```txt
Email: employee email
Password: Welcome@123
```

Example:

```txt
Email: rahul@example.com
Password: Welcome@123
```

---

## How Employee Login Works

The project uses two tables:

```txt
employees table = employee profile
users table     = login account
```

Each employee login user is linked to an employee profile using:

```txt
employee_id
```

Example:

| User | Role | Employee ID |
|---|---|---|
| Admin User | admin | NULL |
| Rahul Kumar | employee | 1 |

This allows the employee to see only their own:

- Tasks
- Leaves
- Attendance

---

## API Endpoints

### Auth APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |

### Employee APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/employees` | Add employee |
| GET | `/api/employees` | Get all employees |
| GET | `/api/employees/:id` | Get single employee |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |

### Task APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tasks` | Add task |
| GET | `/api/tasks` | Get all tasks |
| GET | `/api/tasks/:id` | Get single task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

### Leave APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/leaves` | Apply leave |
| GET | `/api/leaves` | Get all leaves |
| GET | `/api/leaves/:id` | Get single leave |
| PUT | `/api/leaves/:id` | Update leave |
| PATCH | `/api/leaves/:id/status` | Approve/reject leave |
| DELETE | `/api/leaves/:id` | Delete leave |

### Attendance APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/attendance` | Mark attendance |
| GET | `/api/attendance` | Get all attendance records |
| GET | `/api/attendance/:id` | Get single attendance record |
| PUT | `/api/attendance/:id` | Update attendance |
| DELETE | `/api/attendance/:id` | Delete attendance |

### Dashboard APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | Get dashboard statistics |
| GET | `/api/dashboard/activities` | Get recent activities |

---

## Important Workflows

### Admin Workflow

```txt
Login as admin
↓
Add employees
↓
Assign tasks
↓
Review leave requests
↓
Mark attendance
↓
View reports and analytics
```

### Employee Workflow

```txt
Login as employee
↓
View assigned tasks
↓
Apply leave
↓
Track leave status
↓
View attendance records
```

---

## Screenshots

Add screenshots in a `screenshots` folder and update the paths below.

### Login Page

```md
![Login Page](screenshots/login.png)
```

### Dashboard

```md
![Dashboard](screenshots/dashboard.png)
```

### Employees Page

```md
![Employees](screenshots/employees.png)
```

### Tasks Page

```md
![Tasks](screenshots/tasks.png)
```

### Leaves Page

```md
![Leaves](screenshots/leaves.png)
```

### Attendance Page

```md
![Attendance](screenshots/attendance.png)
```

### Reports Page

```md
![Reports](screenshots/reports.png)
```

---

## Key Concepts Used

### JWT Authentication

After successful login, the backend generates a JWT token.  
The frontend stores this token in localStorage and sends it with API requests.

### Password Hashing

Passwords are hashed using bcrypt before storing in MySQL.

### Protected Routes

Protected routes prevent unauthenticated users from accessing dashboard pages.

### Role-Based Access

Admin and employee users see different sidebar menus and data.

### CRUD Operations

The project implements Create, Read, Update, and Delete operations for:

- Employees
- Tasks
- Leaves
- Attendance

### MySQL Joins

The backend uses SQL joins to fetch related data.

Example:

```sql
SELECT tasks.*, employees.name AS employee_name
FROM tasks
LEFT JOIN employees ON tasks.assigned_to = employees.id;
```

---

## Interview Explanation

You can explain this project like this:

> Smart HR & Task Management Dashboard is a full-stack HR SaaS application built using React, Node.js, Express.js, and MySQL. It supports admin and employee login with JWT authentication. Admin users can manage employees, tasks, leaves, attendance, and reports. Employee users are linked with their employee profile using employee_id, so they can only view their own tasks, leave requests, and attendance records. The project includes protected routes, role-based UI, CRUD APIs, MySQL joins, dashboard statistics, and analytics charts.

---

## Resume Points

You can add this to your resume:

```txt
Smart HR & Task Management Dashboard
- Built a full-stack HR management dashboard using React, Node.js, Express.js, and MySQL.
- Implemented JWT authentication, bcrypt password hashing, and role-based access control.
- Developed employee CRUD, task assignment, leave approval workflow, attendance tracking, and analytics reports.
- Integrated REST APIs with Axios and implemented protected routes using React Router.
- Designed a responsive modern dashboard UI with global search, filters, charts, and real-time MySQL statistics.
```

---

## Common Errors and Fixes

### Cannot connect to MySQL

Error:

```txt
ECONNREFUSED 127.0.0.1:3306
```

Fix:

- Start MySQL server
- Check `.env` database credentials

### Access denied for MySQL user

Error:

```txt
Access denied for user 'root'@'localhost'
```

Fix:

- Check `DB_USER`
- Check `DB_PASSWORD`

### User already exists

Error:

```json
{
  "success": false,
  "message": "User already exists with this email"
}
```

Fix:

- Login with that email
- Or delete duplicate user from `users` table

### Employee sees no tasks

Reason:

- Task is not assigned to that employee
- User `employee_id` is missing in `users` table

Fix:

```sql
UPDATE users
SET employee_id = 1
WHERE email = 'rahul@example.com';
```

---

## Future Enhancements

Possible improvements:

- Forgot password
- Email notifications
- Profile image upload
- Role-based backend middleware
- Pagination
- Export reports to PDF/Excel
- Dark mode
- Deployment on Vercel and Render
- Cloud database hosting
- Admin-created password reset

---

## Author

Developed as a full-stack portfolio project for job-switch preparation.

