const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authroutes');
const adminRoutes = require('./routes/adminroutes');
const eventRoutes = require('./routes/eventroutes');
const profileRoutes = require('./routes/profileroutes');
const participantRoutes = require('./routes/participantroutes');

const app = express();

app.use('/uploads', express.static('uploads'));

// middleware
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log(" MongoDB Connected!"))
  .catch(err => console.log(" DB Connection Error:", err))

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/participant', participantRoutes);

app.get('/', (req, res) => {

  res.send("API is running...");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(` Server running on port ${PORT}`));