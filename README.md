# 🧺 WashSphere — Hostel Laundry Management System

> A full-stack web application to digitize and streamline hostel laundry operations — from subscription management to real-time request tracking.

---

## 📌 Overview

**WashSphere** is a role-based Hostel Laundry Management System built for college hostels. It allows students to purchase laundry subscription passes and submit wash requests, while admins can monitor usage, manage students, and track all laundry activity through a dedicated dashboard.

---

## ✨ Features

### 👨‍🎓 Student Portal
- Register and log in securely
- Purchase laundry subscription passes
- Submit and track laundry requests
- View remaining washes and pass expiry

### 🛠️ Admin Dashboard
- View all students and their subscription status
- Monitor laundry request queue and statuses
- Track subscription usage and payment analytics
- Manage and update request statuses

### 🔐 Authentication
- JWT-based secure login
- Role-based access control (Student / Admin)

---

## 🏗️ Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Frontend    | React 19, Vite, React Router DOM  |
| UI          | Lucide React, Recharts, Custom CSS|
| Backend     | Node.js, Express 5                |
| Database    | MySQL (mysql2)                    |
| Auth        | JWT (JSON Web Tokens)             |
| HTTP Client | Axios                             |
| Dev Tool    | Concurrently                      |

---

## 📁 Project Structure

```
WashSphere/
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Route logic (auth, student, subscription, request, payment, analytics)
│   ├── middleware/      # Auth middleware
│   ├── models/          # DB schema definitions
│   ├── routes/          # Express routers
│   ├── scripts/         # DB init & migration scripts
│   └── server.js        # Entry point
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── StudentDashboard.jsx
│       │   └── AdminDashboard.jsx
│       ├── styles/
│       ├── utils/
│       ├── App.jsx
│       └── main.jsx
│
├── package.json         # Root scripts (concurrently)
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [MySQL](https://www.mysql.com/) installed and running

### 1. Clone the Repository
```bash
git clone https://github.com/harsha0601/Washsphere.git
cd Washsphere
```

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend/` folder:

```env
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=washsphere
PORT=5000
JWT_SECRET=your_jwt_secret_key
```

### 4. Initialize the Database
```bash
cd backend
node scripts/init_db.js
```

### 5. Run the Application

Run both frontend and backend concurrently from the root:
```bash
npm run dev:frontend   # Starts React frontend (Vite)
npm run dev:backend    # Starts Express backend
```

Or run both together:
```bash
npx concurrently "npm run dev:backend" "npm run dev:frontend"
```

| Service  | URL                     |
|----------|-------------------------|
| Frontend | http://localhost:5173   |
| Backend  | http://localhost:5000   |

---

## 🗄️ Database Schema (3NF Normalized)

The database follows **Third Normal Form (3NF)** with the following core tables:

- `students` — Student accounts and profile info
- `subscriptions` — Subscription pass details (type, duration, washes)
- `student_subscriptions` — Links students to their active passes
- `laundry_requests` — Individual wash request records
- `payments` — Payment history for passes

---

## 🔌 API Endpoints (Overview)

| Method | Endpoint                    | Description                    |
|--------|-----------------------------|--------------------------------|
| POST   | `/api/auth/login`           | Student/Admin login            |
| POST   | `/api/auth/register`        | Student registration           |
| GET    | `/api/students`             | Get all students (Admin)       |
| GET    | `/api/subscriptions`        | Get subscription plans         |
| POST   | `/api/subscriptions/buy`    | Purchase a subscription        |
| POST   | `/api/requests`             | Submit a laundry request       |
| GET    | `/api/requests`             | Get all requests (Admin)       |
| GET    | `/api/analytics`            | Dashboard analytics (Admin)    |

---

## 👥 Team

Built as a **Database Management Systems (DBMS) project** — SRM Institute of Science and Technology.

---

## 📄 License

This project is for academic purposes. All rights reserved.
