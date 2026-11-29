# Smart Roster Management System (RosterFlow)

A Smart Workforce and Employee Roster Management System built using the **MERN Stack (MongoDB, Express.js, React.js, Node.js)**.

RosterFlow is designed to simplify workforce scheduling by automating employee allocation, managing employee availability, handling leaves and weekly offs, and generating monthly rosters across multiple brands, pods, and operational processes.

## Overview

Managing employee schedules manually across multiple brands and processes can be time-consuming and complicated. RosterFlow aims to solve this problem through centralized employee management, automated roster generation, and scheduling conflict detection.

The application helps managers organize their workforce efficiently, maintain operational coverage, and reduce manual scheduling efforts.

## Key Features

- **Employee Management:** Add, update, view, and manage employee information.
- **Brand Management:** Manage multiple brands and their operational requirements.
- **Pod Management:** Organize employees into different teams or pods.
- **Process Management:** Manage operational processes such as Customer Support (CS), ACC, Retention, and NDR.
- **Employee Assignments:** Allocate employees to specific brands and processes.
- **Availability Management:** Manage employee availability and scheduling preferences.
- **Leave Management:** Track employee leaves and prevent scheduling conflicts.
- **Weekly Off Management:** Configure employee weekly offs.
- **Holiday Management:** Manage holidays and non-working days.
- **Monthly Roster Generation:** Generate employee schedules for an entire month.
- **Conflict Detection:** Identify overlapping assignments, leave conflicts, and staffing shortages.
- **Roster Validation:** Validate roster entries before publishing.
- **Dashboard:** Monitor employee allocation, staffing coverage, and roster statistics.

## Business Requirements

The system is designed around a workforce environment with:

- 30+ employees
- Multiple operational pods
- Multiple D2C brands
- Multiple business processes
- Dedicated employee assignments for most brands
- Shared resource allocation for selected brands

The roster generation process considers employee availability, assigned processes, weekly offs, approved leaves, and staffing requirements.

## Technology Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Bootstrap / Tailwind CSS (as configured)

### Backend
- Node.js
- Express.js
- REST API

### Database
- MongoDB
- Mongoose

### Authentication & Security
- JWT Authentication
- Password Hashing with bcrypt

## Project Structure

```text
smart-roster-management-system/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── hooks/
│       ├── context/
│       └── App.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── utils/
│   └── server.js
│
├── README.md
└── .gitignore
```

*Note: The structure above is a suggested organization. Adjust it to match the actual folders and files in your repository.*

## Database Models

The system can use the following MongoDB collections:

| Model | Description |
|---|---|
| Employee | Stores employee information |
| Pod | Stores team and pod details |
| Brand | Stores brand information |
| Process | Stores operational processes |
| BrandProcess | Defines brand-specific process requirements |
| Assignment | Manages employee-to-brand assignments |
| Availability | Stores employee availability |
| Leave | Manages employee leave records |
| Holiday | Stores holiday configurations |
| Roster | Stores monthly roster information |
| RosterEntry | Stores individual daily roster assignments |

## How Roster Generation Works

1. Admin configures employees, brands, pods, and processes.
2. Employee assignments and staffing requirements are configured.
3. Employee availability, leaves, holidays, and weekly offs are considered.
4. Manager selects the required month and initiates roster generation.
5. The system allocates employees according to configured scheduling rules.
6. The generated roster is validated for conflicts and staffing coverage.
7. Manager reviews and publishes the final roster.

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- MongoDB
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/smart-roster-management-system.git
```

### 2. Navigate to the Project

```bash
cd smart-roster-management-system
```

### 3. Install Dependencies

Install frontend and backend dependencies separately:

```bash
cd server
npm install
```

```bash
cd ../client
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the server directory.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/rosterflow
JWT_SECRET=your_secret_key
NODE_ENV=development
```

Use your actual environment variable names as defined in your backend configuration. Never upload real credentials or secrets to GitHub.

### 5. Start the Backend

```bash
cd server
npm run dev
```

### 6. Start the Frontend

Open another terminal:

```bash
cd client
npm run dev
```

Open the local frontend URL displayed in your terminal.

## Future Improvements

- Advanced automated roster optimization.
- Drag-and-drop employee scheduling.
- Role-based access control for Admins and Pod Leads.
- Employee self-service portal.
- Export rosters to Excel and PDF.
- Email and notification integration.
- Roster history and version management.
- Advanced workforce analytics and reporting.

## Project Objective

The main objective of RosterFlow is to reduce manual workforce scheduling, improve resource utilization, maintain staffing coverage, and provide managers with a reliable platform for employee roster planning.

## Author

**Your Name**

- GitHub: https://github.com/YOUR_USERNAME
- LinkedIn: YOUR_LINKEDIN_URL

## License

This project is licensed under the MIT License.
