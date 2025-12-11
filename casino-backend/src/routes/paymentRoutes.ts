// /routes/paymentRoutes.ts
import { Router } from "express";
import { createWithdrawRequest,getAllUserBankDetails,getAllWithdrawals, getUserBankDetails, initiatePayment, paymentNotification, updateWithdrawalStatus } from "../controllers/paymentController";
import { authenticate } from "../middleware/authMiddleware";

const router = Router();

// POST route to initiate payment
router.post("/deposit", authenticate,initiatePayment);

// POST route to handle Paygate10 payment notification (callback)
router.post("/notification" ,paymentNotification);

// POST route to initiate payment
router.post("/withdraw" , authenticate , createWithdrawRequest);
router.post("/updateWithdrawalStatus", authenticate , updateWithdrawalStatus);
router.get("/getAllWithdrawals", authenticate , getAllWithdrawals);
router.get("/getUserBankDetails", authenticate , getUserBankDetails);
router.get("/getAllUserBankDetails", authenticate , getAllUserBankDetails);


export default router;
