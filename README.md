# HRMS.
react try
hrms/
├── vercel.json                         ← NEW
├── package.json                        ← NEW
├── .gitignore                          ← NEW
├── server/
│   ├── package.json
│   ├── .gitignore
│   └── src/
│       ├── index.js                    ← MODIFIED (serverless)
│       ├── seed.js
│       ├── models/
│       │   ├── User.js
│       │   ├── Department.js
│       │   ├── Attendance.js
│       │   └── Leave.js
│       ├── middleware/
│       │   └── auth.js
│       ├── utils/
│       │   └── date.js
│       └── routes/
│           ├── auth.js
│           ├── employees.js
│           ├── departments.js
│           ├── attendance.js
│           ├── leaves.js
│           └── dashboard.js
└── client/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── api.js                      ← MODIFIED
        ├── main.jsx
        ├── App.jsx
        ├── auth.jsx
        ├── styles.css
        └── pages/
            ├── Login.jsx
            ├── Dashboard.jsx
            ├── Employees.jsx
            ├── EmployeeForm.jsx
            ├── Attendance.jsx
            ├── Leaves.jsx
            └── LeaveApprovals.jsx
