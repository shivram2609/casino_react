import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// Configure Nodemailer with privateemail SMTP
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: 465, // Use 465 for SSL or 587 for TLS
  secure: true, // true for port 465, false for port 587
  auth: {
    user: process.env.EMAIL_USER, // example: support@yourdomain.com
    pass: process.env.EMAIL_PASS, // your mail password or app password
  },
});

export default transporter;
