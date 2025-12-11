import { Request, Response, NextFunction } from "express";
import User from "../models/userModel";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import twilio from "twilio";
import UserBalance from "../models/userBalance";

const JWT_SECRET = process.env.JWT_SECRET || "default_secret";
const JWT_EXPIRATION = process.env.JWT_EXPIRATION || "604800"; // Default 1 hour

// Twilio Setup
const twilioClient = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
// Twilio Client Setup
const TWILIO_VERIFY_SERVICE_SID = process.env.TWILIO_VERIFY_SERVICE_SID || "default_verify_service_sid";

const isValidPhoneNumber = (phone: string) => {
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    return phoneRegex.test(phone);
  };

export const sendOtp = async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
// Generate OTP and Send SMS
    const { phone, resetting } = req.body;

    if (!isValidPhoneNumber(phone)) {
      return res.status(400).json({ success: false, error: "Invalid phone number format!" });
    }

    try {
        const existingUser = await User.findOne({ where: { phone } });
        console.log('Resetting value: ', resetting);
        if (existingUser && !resetting) {
            return res.json({success: false, message: "Number already exists" });
        }

        const user = await User.findOrCreate({
            where: { phone },
        });

        const verification = await twilioClient.verify.v2
        .services(TWILIO_VERIFY_SERVICE_SID)
        .verifications.create({ to: phone, channel: "sms" });
    
          res.json({ success: true, message: "OTP sent successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Error sending OTP", error });
        }
    // try {
    //     // const existingUser = await User.findOne({ where: { phone } });
    //     // if (existingUser) {
    //     //     return res.status(302).json({success: false, message: "Number already exists" });
    //     // }

    //     // Save OTP in database with expiry time
    //     const otp = Math.floor(100000 + Math.random() * 900000).toString();
    //     const otpExpires = new Date(Date.now() + 5 * 60 * 1000); // OTP expires in 5 minutes

    //     const [user, created] = await User.findOrCreate({
    //         where: { phone },
    //         defaults: { otp, otpExpires },
    //     });

    //     if (!created) {
    //         // If user exists, update OTP and expiry
    //         await user.update({ otp, otpExpires });
    //     }

    //     // Send OTP via Twilio
    //     await twilioClient.messages.create({
    //         body: `Your OTP is: ${otp}`,
    //         from: TWILIO_PHONE,
    //         to: phone,
    //     });

    //     res.json({ success: true, message: "OTP sent successfully" });
    // } catch (error) {
    //     res.status(500).json({ success: false, message: "Error sending OTP", error });
    // }
};

// Verify OTP and Authenticate
export const verifyOtp = async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {

    const { phone, otp } = req.body;

    if (!phone || !otp) {
        return res.status(400).json({ success: false, message: "Phone and OTP are required" });
    }
  
      
    const verificationCheck = await twilioClient.verify.v2
      .services(TWILIO_VERIFY_SERVICE_SID)
      .verificationChecks.create({ to: phone, code: otp });

      if (verificationCheck.status === "approved") {
        await User.update({ isVerified: true }, { where: { phone } });
        res.json({ success: true, message: "OTP Verified! Enter your passcode." });
      } else {
        res.status(400).json({ success: false, error: "Invalid OTP" });
      }
    
    // try{
    //     const user = await User.findOne({ where: { phone } });
        
    //     console.log(user)
    //     if (!user) {
    //         return res.status(404).json({ success: false, message: "User not found" });
    //     }

    //     if (user.otp !== otp || new Date() > user.otpExpires) {
    //         return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
    //     }

    //     // Generate JWT Token
    //     // const token = jwt.sign({ phone }, process.env.JWT_SECRET, { expiresIn: "7d" });
    //     const token = jwt.sign({ phone: user.phone }, process.env.JWT_SECRET as string, { expiresIn: "7d" });

    //     res.json({ success: true, message: "OTP verified", token });
    // } catch (error) {
    //     console.error("Error verifying OTP:", error);
    //     res.status(500).json({ success: false, message: "Internal server error", error });
    // }
};


// 📌 **Passcode Validation (Dummy Check)**
// app.post("/validate-passcode", (req, res) => {
//     const { passcode1, passcode2 } = req.body;
//     const storedPasscode = "123456"; // Replace with actual DB passcode
  
//     if (passcode1 === passcode2 && passcode1 === storedPasscode) {
//       res.json({ success: true, message: "Login Successful!" });
//     } else {
//       res.status(400).json({ success: false, error: "Passcode mismatch." });
//     }
//   });

export const signUpPhone = async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
    try {
        const { phone, passcode1, passcode2, shared_by } = req.body;
        console.log(shared_by);

        // console.log(shareLink)
        if (passcode1 !== passcode2) {
            return res.status(400).json({ success: false, error: "Passcodes do not match!" });
        }
        // Check if the user exists and is verified
        const user = await User.findOne({ where: { phone, isVerified: true } });

        if (!user) {
        return res.status(400).json({ success: false, error: "Phone number not verified!" });
        }
        if (shared_by){
          // console.log(shared_by);
          user.is_reffered_by = shared_by
          user.save()
          // const shareLink = await ShareLink.findOne({
          //   where: { code: redirectCode }
          // });
          // if (!shareLink) {
          //   console.warn("Invalid share link code");
          //   return;
          // }
          // Step 2: Create a new referral tracking entry
          
        }
        
        // Hash the passcode before saving
        const hashedPasscode = await bcrypt.hash(passcode1, 10);

        // Update user passcode
        await user.update({ password: hashedPasscode });
        res.json({ success: true, message: "Passcode set successfully! Logged in."});
    } catch (error) {
        res.status(400).json({ success: false,  message: "Internal server error", error });
    }
}

