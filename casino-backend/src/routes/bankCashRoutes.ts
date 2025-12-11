import express from "express";
import { getBankCash, updateBankCash } from "../controllers/bankCashController";
import { authenticate } from "../middleware/authMiddleware";

const router = express.Router();

// ✅ Routes using controller functions
router.get("/get-bank-cash", authenticate,getBankCash);
router.post("/update-bank-cash", authenticate,updateBankCash);

export default router;