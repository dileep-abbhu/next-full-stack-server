const express = require('express');
const router = express.Router();
const cors = require('cors');
const morgan = require('morgan');  
const mongoose = require('mongoose');
const { readdirSync } = require('fs');

require('dotenv').config();
const app = express();
app.use("/api/uploads", express.static('uploads'));

app.use(cors({
    origin: ['http://localhost:3000'],
    credentials: true,
}));

// db
mongoose.connect(process.env.DATABASE)
.then(() => console.log('DB Connected'))
.catch(err => {
  console.log('DB Connection Error:', err);
});

// Middleware
app.use(express.json({ limit: '5mb' }));  // Body parser
app.use(morgan('dev'));  // Logging middleware

// Routes
readdirSync('./routes').forEach((file) => {
  const route = require(`./routes/${file}`);
  app.use('/api', route);
});

app.listen(8000, () => {
  console.log('Server is running on port 8000');
});

module.exports = router;