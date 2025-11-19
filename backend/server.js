const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const multer = require('multer'); // Import multer
const restaurantRoutes = require('./routes/restaurantRoutes');
dotenv.config();

const app = express();
const port = 5000;

// Connect to MongoDB
mongoose.connect('mongodb://0.0.0.0:27017/zomato')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Middleware setup
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Multer setup for file uploads
const upload = multer({
  limits: { fileSize: 10 * 1024 * 1024 } 
});
app.get('/', (req, res) => {
  res.send('Backend is running...');
});

app.use('/api', restaurantRoutes);
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({ message: 'Internal Server Error' });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
