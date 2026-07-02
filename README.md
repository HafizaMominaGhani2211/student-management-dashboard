# Student Management Dashboard — Full Stack Integration

**DecodeLabs Full Stack Development Internship — Project 4**

A complete full stack CRUD application connecting a vanilla HTML/CSS/JS frontend to a Node.js + Express + MongoDB (Mongoose) backend. This project integrates the work from Projects 1–3 into one live, end-to-end system: the frontend fetches, creates, updates, and deletes real student records stored in MongoDB Atlas, with full loading and error state handling.

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript (`fetch` API) |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas + Mongoose |
| Testing | Postman |

---

## 📁 Project Structure

```
student-management-fullstack/
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── backend/
│   ├── server.js
│   ├── config/db.js
│   ├── models/Student.js
│   ├── controllers/studentController.js
│   ├── routes/studentRoutes.js
│   ├── package.json
│   ├── .env.example
│   └── .gitignore
└── README.md
```

---

## ✨ Features

- Dashboard layout with live stats (total students, departments)
- Register new students via a validated form
- View all students in a dynamic, responsive table
- Live search by name or roll number (debounced)
- Edit existing students (inline form pre-fill)
- Delete students with a confirmation modal
- Loading indicators during every network request
- Success and error banners/messages
- Backend online/offline status indicator
- Full CRUD wired to a real MongoDB database via REST API

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/students` | Get all students (supports `?search=term`) |
| POST | `/students` | Create a new student |
| PUT | `/students/:id` | Update an existing student |
| DELETE | `/students/:id` | Delete a student |

**Sample request body (POST / PUT):**
```json
{
  "name": "Ali Khan",
  "rollNumber": "BSCS-2026-101",
  "email": "ali.khan@example.com",
  "department": "Computer Science",
  "age": 20
}
```

**Sample success response:**
```json
{
  "success": true,
  "message": "Student created successfully",
  "data": {
    "_id": "665f1c2e8a1b2c0012345678",
    "name": "Ali Khan",
    "rollNumber": "BSCS-2026-101",
    "email": "ali.khan@example.com",
    "department": "Computer Science",
    "age": 20,
    "createdAt": "2026-07-02T10:15:00.000Z"
  }
}
```

---

## 🚀 Getting Started

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env and paste your MongoDB Atlas connection string
npm run dev
```

Backend runs at: `http://localhost:5500`

### 2. Frontend Setup

No installation needed. Just open `frontend/index.html` in your browser — or, for auto-reload during development, right-click it in VS Code and choose **"Open with Live Server."**

> Make sure the backend is running first, or the dashboard will show a "Backend offline" status and an error state when loading students.

---

## 🧪 Testing

This project was tested with:
1. **Postman** — all four endpoints tested individually with sample payloads (see Testing section of project write-up).
2. **Browser** — full user flow tested: load, add, search, edit, and delete a student, confirming the UI updates correctly after each action.

---

## 👨‍🎓 Author

Built as part of the DecodeLabs Full Stack Development Internship (Batch 2026), Project 4 — following directly from Project 1 (Responsive Frontend), Project 2 (REST API), and Project 3 (Database Integration).
