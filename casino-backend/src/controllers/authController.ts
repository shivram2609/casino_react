import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/userModel";
import UserBalance from "../models/userBalance";
import transporter from "../config/nodemailer";
import BankCash from "../models/bankCash";
import { CustomRequest } from "../types";
import crypto from 'crypto';
import { encodeToken, isValidToken, decodeToken } from "../utils/hashUtils";

const JWT_SECRET = process.env.JWT_SECRET || "default_secret";
const JWT_EXPIRATION = process.env.JWT_EXPIRATION || "604800"; // Default 1 hour
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000"; // Default frontend URL


// **User Signup**
export const signup = async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = jwt.sign({ email }, JWT_SECRET, { expiresIn: "1d" });
    const newUser = await User.create({
      email, password: hashedPassword, isVerified: false,
      verificationToken,
    });

    // Send verification email
    const verificationLink = `${FRONTEND_URL}/login?token=${verificationToken}`;

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "Verify Your Email",
      html: `<p>Click the link below to verify your email:</p>
             <a href="${verificationLink}">${verificationLink}</a>`,
    });

    return res.status(201).json({ message: "Signup successful! Check your email for verification." });
  } catch (error) {
    next(error);
  }
};

// **User Login**
export const login = async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
  const { phone, email, passcode } = req.body;

  try {
    let user;

    // Determine login method: phone or email
    if (phone) {
      user = await User.findOne({ where: { phone, isVerified: true }, include: [{ model: UserBalance, as: "user_balance", attributes: ["balance"] }] });
    } else if (email) {
      user = await User.findOne({ where: { email, isVerified: true }, include: [{ model: UserBalance, as: "user_balance", attributes: ["balance"] }] });
    } else {
      return res.status(400).json({ success: false, error: "Phone or email is required for login!" });
    }

    if (!user) {
      return res.status(400).json({ success: false, error: "User not found or not verified!" });
    }

    // Compare hashed passcode (password)
    const isMatch = await bcrypt.compare(passcode, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, error: "Invalid passcode!" });
    }

    // Ensure user balance exists
    let userBalance = await UserBalance.findOne({ where: { userId: user.id } });
    if (!userBalance) {
      userBalance = await UserBalance.create({ userId: user.id, balance: 20.00 });
    }

    const balance = parseFloat(userBalance.balance.toString()).toFixed(2);
    // const bank_cash = parseFloat(userBalance.bank_cash.toString()).toFixed(2);
    const expiresIn = Number(JWT_EXPIRATION);

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, firstname: user.firstname, lastname: user.lastname, phone: user.phone, balance },
      JWT_SECRET,
      { expiresIn }
    );

    const expiryTimestamp = Date.now() + expiresIn * 1000; // Convert seconds to milliseconds

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        phone: user.phone,
        balance: balance,
        is_superuser: user.is_superuser,
      },
      expiresAt: expiryTimestamp,
    });

  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ success: false, error: "Server error" });
  }
};

// const { email, password } = req.body;

// if (!email || !password) {
//   return res.status(400).json({ message: "All fields are required" });
// }

// try {
//   // Find user
//   const user = await User.findOne({ where: { email},
//     include: [
//       {
//         model: UserBalance,
//         as: "user_balance", // Must match the alias used in the association
//         attributes: ["balance"], // Fetch only balance field
//       },
//     ], });
//   if (!user) {
//     return res.status(400).json({ message: "Invalid credentials" });
//   }

//   // Compare password
//   const isMatch = await bcrypt.compare(password, user.password);
//   if (!isMatch) {
//     return res.status(400).json({ message: "You have entered wrong password" });
//   }
//    // **Ensure user has a balance, create if not found**
//    let userBalance = await UserBalance.findOne({ where: { userId: user.id } });
//    if (!userBalance) {
//      userBalance = await UserBalance.create({ userId: user.id, balance: 550.00 });
//    }

//    const balance = parseFloat(userBalance.balance.toString()).toFixed(2);
//    // Ensure expiresIn is a number (in seconds)
//    const expiresIn = Number(JWT_EXPIRATION); // Convert to number to avoid NaN issues

//    // Generate JWT token
//    const token = jwt.sign(
//      { id: user.id, email: user.email, name: user.name, balance: balance },
//      JWT_SECRET,
//      { expiresIn }
//    );

//    const expiryTimestamp = Date.now() + expiresIn * 1000; // Convert seconds to milliseconds

//    return res.status(200).json({
//      message: "Login successful",
//      token,
//      user: {
//        id: user.id,
//        name: user.name,
//        email: user.email,
//        balance: balance,
//      },
//      expiresAt: expiryTimestamp,
//    });
// } catch (error) {
//   console.error("Login Error:", error);
//   return res.status(500).json({ message: "Server error" });
// }


// Get User Details 

export const getUser = async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
  try {
    // Get user ID from authenticated request
    const userId = (req as any).user.id; // Ensure `req.user` is correctly set by middleware

    // Fetch user details
    const user = await User.findOne({
      where: { id: userId },
      include: [
        {
          model: UserBalance,
          as: "user_balance",
          attributes: ["balance"], // ✅ Fetch user's balance
        },
      ],
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Fetch bank cash details
    const bankCashRecord = await BankCash.findOne();
    const bank_cash = bankCashRecord ? bankCashRecord.amount : 0; // Default to 0 if no record

    return res.status(200).json({
      user: {
        id: user.id,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        phone: user.phone,
        balance: user.user_balance ? user.user_balance.balance : 0, // Default 0 if null
        bank_cash: bank_cash,
        is_superuser: user.is_superuser,
        address: user.address,
        country: user.country,
        city: user.city,
        postal_code: user.postal_code,
      },
    });

  } catch (error) {
    const errorMessage = (error instanceof Error) ? error.message : "Unknown error";
    return res.status(500).json({ message: "Server error", error: errorMessage });
  }
};




// **Verify Email API**
export const verifyEmail = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
  const { token } = req.query;

  if (!token) {
    return res.status(400).json({ message: "Invalid or expired token." });
  }

  try {
    const decoded = jwt.verify(token as string, JWT_SECRET) as { email: string };
    const user = await User.findOne({ where: { email: decoded.email } });

    if (!user || user.isVerified) {
      return res.status(400).json({ message: "Invalid or already verified." });
    }

    user.isVerified = true;
    user.verificationToken = null;
    await user.save();

    return res.status(200).json({ message: "Email successfully verified! You can now log in." });
  } catch (error) {
    console.error("Email Verification Error:", error);
    return res.status(400).json({ message: "Invalid or expired token." });
  }
};

export const checkUserExist = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const { email, phone } = req.query;

  if (!email && !phone) {
    res.status(400).json({ message: "Email & Phone is required." });
    return;
  }

  try {
    let user;
    if (email) {
      user = await User.findOne({ where: { email } });
    } else if (phone) {
      user = await User.findOne({ where: { phone } });
    }

    if (user) {
      res.json({ exists: true });
    } else {
      res.json({ exists: false });
    }

  } catch (error) {
    console.error("Error checking user:", error);
    res.status(500).json({ message: "Error checking user" });
  }

};

export const sendContactEmail = async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }


    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: process.env.EMAIL_TO,
      subject: "betstream.ie",
      text: message,
    });

    return res.status(200).json({ message: "Message sent successfully" });
  } catch (error) {
    console.error("Email send error:", error);
    return res.status(500).json({ message: "Failed to send message" });
  }
};

// **Generate Token from User Id**
export const getToken = async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
  try {
    // Get user ID from authenticated request
    const userId = (req as any).user.id; // Ensure `req.user` is correctly set by middleware
    const user = await User.findOne({
      where: { id: userId }
    });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const token = await encodeToken(userId);
    // const decodedToken = await decodeToken(token);
    // const validToken = await isValidToken(token);
    res.status(200).json({ token, userId });
  } catch (error) {
    console.error("Error fetching balance:", error);
    res.status(500).json({ message: "Error fetching balance" });
  }
};