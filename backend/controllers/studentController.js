// controllers/studentController.js
// Purpose: The actual business logic for each endpoint.
// Routes will call these functions — routes themselves stay "dumb" (just mapping).

const Student = require('../models/Student');

// @desc    Get all students (supports optional ?search= query)
// @route   GET /students
const getStudents = async (req, res) => {
  try {
    const { search } = req.query; // e.g. /students?search=ali

    let query = {};
    if (search) {
      // $or means: match if EITHER name OR rollNumber matches.
      // $regex with 'i' option = case-insensitive partial match
      // (so searching "ali" finds "Ali Khan").
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { rollNumber: { $regex: search, $options: 'i' } },
        ],
      };
    }

    const students = await Student.find(query).sort({ createdAt: -1 }); // newest first

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error while fetching students',
      error: error.message,
    });
  }
};

// @desc    Create a new student
// @route   POST /students
const createStudent = async (req, res) => {
  try {
    const { name, rollNumber, email, department, age } = req.body;

    // Basic presence validation (Mongoose schema also validates,
    // but checking early gives faster, clearer error messages)
    if (!name || !rollNumber || !email || !department || !age) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required: name, rollNumber, email, department, age',
      });
    }

    const student = await Student.create({ name, rollNumber, email, department, age });

    res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: student,
    });
  } catch (error) {
    // Mongoose "duplicate key" error (e.g. duplicate rollNumber) has code 11000
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'A student with this roll number already exists',
      });
    }
    // Mongoose validation errors (e.g. bad email format, age out of range)
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while creating student',
      error: error.message,
    });
  }
};

// @desc    Update an existing student
// @route   PUT /students/:id
const updateStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true, // return the UPDATED document, not the old one
        runValidators: true, // re-run schema validation on update
      }
    );

    res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: updatedStudent,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid student ID format' });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while updating student',
      error: error.message,
    });
  }
};

// @desc    Delete a student
// @route   DELETE /students/:id
const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    await student.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
      data: {},
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid student ID format' });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while deleting student',
      error: error.message,
    });
  }
};

module.exports = {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
};
