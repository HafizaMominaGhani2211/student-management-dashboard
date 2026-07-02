// config/db.js
// Purpose: Isolate MongoDB connection logic so server.js stays clean.
// This is exactly the same connection strategy from Project 3 (MongoDB Atlas).

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // mongoose.connect() returns a Promise, so we await it.
    // The URI comes from .env — never hardcode secrets in source code.
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If connection fails (bad URI, wrong password, network issue),
    // log the exact reason and stop the app — there's no point running
    // a backend that can't reach its database.
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1); // Exit with failure code
  }
};

module.exports = connectDB;
