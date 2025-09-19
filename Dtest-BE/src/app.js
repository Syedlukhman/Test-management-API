const express = require('express');
const app = express();
app.use(express.json());
require('dotenv').config();
const cors = require('cors');
const Joi = require('joi');
const { createDbInstance } = require('./config/conn')
const routes = require('./router');
const { errorConverter, errorHandler } = require('./middleware/index');
const { seedDatabase } = require('./scripts/seed');

// Enable CORS with specific origin configuration
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
// Async function to start the server with database seeding
seedDatabase();


// app.use('/api', routes);

app.use('/', routes);

app.listen(5000, async () => {
    console.log(`Server Started Successfully at ${process.env.PORT}`);
});
// Use error handling middleware
app.use(errorConverter); // Converts generic errors to ApiError instances
app.use(errorHandler); // Custom error handler that returns error responses