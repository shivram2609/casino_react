import express from "express";
import { getBalance, placeBet, updateBalance } from "../controllers/balanceController";
import { authenticate } from "../middleware/authMiddleware";

const router = express.Router();

router.get("/", authenticate, getBalance);
router.post("/update", authenticate, updateBalance);
router.post("/place-bet", authenticate, placeBet);

export default router;
