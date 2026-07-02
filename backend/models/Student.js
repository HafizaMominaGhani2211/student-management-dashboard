// models/Student.js
// Purpose: Defines the SHAPE of a Student document in MongoDB.
// Mongoose enforces this shape — if someone tries to save invalid data
// (e.g., missing name), Mongoose rejects it BEFORE it reaches the database.

const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true, // removes accidental leading/trailing spaces
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true, // prevents two students from having the same roll number
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [10, 'Age must be at least 10'],
      max: [100, 'Age seems invalid'],
    },
  },
  {
    // Automatically adds createdAt and updatedAt fields — useful for
    // showing "last updated" info later, and good practice generally.
    timestamps: true,
  }
);

// mongoose.model(collectionNameSingular, schema)
// Mongoose automatically pluralizes + lowercases this to find/create
// the "students" collection in MongoDB.
module.exports = mongoose.model('Student', studentSchema);
