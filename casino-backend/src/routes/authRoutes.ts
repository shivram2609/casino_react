import express, { Request, Response, NextFunction } from "express";
import { signup, login ,getUser, getToken, verifyEmail, checkUserExist, sendContactEmail} from "../controllers/authController";
import { sendOtp, verifyOtp, signUpPhone } from "../controllers/otpController";
import { authenticate } from "../middleware/authMiddleware";

const router = express.Router();

router.post("/signup", (req: Request, res: Response, next: NextFunction) => {
  signup(req, res, next).catch(next); // Explicitly handle errors
});

router.post("/login", (req: Request, res: Response, next: NextFunction) => {
  login(req, res, next).catch(next); // Explicitly handle errors
});

router.post("/contact", (req: Request, res: Response, next: NextFunction) => {
  sendContactEmail(req, res, next).catch(next); // Explicitly handle errors
});

router.get("/getUser",authenticate,(req: Request, res: Response, next: NextFunction) => {
  getUser(req, res, next).catch(next); // Explicitly handle errors
});

router.get("/getToken",authenticate,(req: Request, res: Response, next: NextFunction) => {
  getToken(req, res, next).catch(next); // Explicitly handle errors
});

router.get("/verify-email", (req: Request, res: Response, next: NextFunction) => {
  verifyEmail(req, res, next).catch(next); // Explicitly handle errors
});

router.post("/send-otp", (req: Request, res: Response, next: NextFunction) => {
  sendOtp(req, res, next).catch(next); // Explicitly handle errors
});

router.post("/verify-otp", (req: Request, res: Response, next: NextFunction) => {
  verifyOtp(req, res, next).catch(next); // Explicitly handle errors
});

router.post("/signup-phone", (req: Request, res: Response, next: NextFunction) => {
  signUpPhone(req, res, next).catch(next); // Explicitly handle errors
});

router.get("/check-user-exist", (req: Request, res: Response, next: NextFunction) => {
  checkUserExist(req, res, next).catch(next); // Explicitly handle errors
});


export default router;
