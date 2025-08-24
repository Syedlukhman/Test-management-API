const nodemailer = require('nodemailer');
const ApiError = require('../utils/ApiError.utils');
const httpStatus = require('http-status'); // Add this import
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendEmail = async (args) => {
    try {
        const { password, email, name, reset = false, } = args;

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: reset ? 'Your Dtest password has been reset' : `Welcome ${name}! Your Account Password`,
            html: `
            ${reset ? 'Hello Your password has been reset successfully.' : 'Welcome to our Dtest platform!'}
            <p>Your account has been created successfully.</p>
            <p><strong>Your login credentials:</strong></p>
            <p>Email: ${email}</p>
            <p>Password: <strong>${password}</strong></p>
            <p>Please keep this password secure and do not share it with anyone.</p>
            <br>
            <p>Best regards,<br>The Team</p>`
        };

        await transporter.sendMail(mailOptions);
        console.log('Password email sent to:', email);
    } catch (error) {
        throw new ApiError(httpStatus.BAD_REQUEST,
            "Error in sending email",
            "EMAIL_SEND_ERROR"
        );
    }
}



module.exports = {
    sendEmail,
    transporter
}