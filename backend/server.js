// server.js
// Purpose: The entry point of the backend. Wires everything together:
// loads env vars -> connects DB -> sets up middleware -> mounts routes -> starts listening.

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');

dotenv.config(); // loads variables from .env into process.env

connectDB(); // connect to MongoDB Atlas before accepting requests

const app = express();

// ----- MIDDLEWARE -----

// CORS: allows the frontend (different origin, e.g. a file:// page or
// Live Server on port 5500) to send requests to this backend (port 5000).
// Without this, the browser blocks the request with a CORS policy error.
app.use(
  cors({
    origin: '*', // for learning/dev purposes, allow any origin.
    // In a real production app, you'd restrict this to your actual
    // frontend domain, e.g. origin: 'https://mystudentapp.com'
  })
);

// Parses incoming JSON request bodies into req.body (needed for POST/PUT)
app.use(express.json());

// ----- ROUTES -----

// A simple root route — useful to confirm the server is alive when you
// visit http://localhost:5000 directly in a browser.
app.get('/', (req, res) => {
  res.send('Student Management API is running...');
});

// Every request to /students gets routed to studentRoutes
app.use('/students', studentRoutes);

// ----- 404 HANDLER (for any route that doesn't match above) -----
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ----- START SERVER -----
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
