const express = require('express');
const app = express();
app.use(express.json());
require('dotenv').config();
const cors = require('cors');
const Joi = require('joi');

const routes = require('./router');
const { errorConverter, errorHandler } = require('./middleware/index');

// Enable CORS
app.use(cors());

app.use('/', routes);

app.listen(process.env.PORT, () => {
    console.log(`Server Started Successfully at ${process.env.PORT}`);
});
// Use error handling middleware
app.use(errorConverter); // Converts generic errors to ApiError instances
app.use(errorHandler); // Custom error handler that returns error responses
