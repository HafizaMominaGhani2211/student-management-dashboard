// routes/studentRoutes.js
// Purpose: Maps HTTP method + URL combinations to controller functions.
// This file should stay SHORT — no logic here, just mapping.

const express = require('express');
const router = express.Router();

const {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');

// GET    /students        -> fetch all (or search)
// POST   /students         -> create one
router.route('/').get(getStudents).post(createStudent);

// PUT    /students/:id     -> update one
// DELETE /students/:id     -> delete one
router.route('/:id').put(updateStudent).delete(deleteStudent);

module.exports = router;
