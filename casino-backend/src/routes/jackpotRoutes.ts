import express from "express";
import { getJackpot, updateJackpot } from "../controllers/jackpotController";
import { authenticate } from "../middleware/authMiddleware";
import { get } from "http";

const router = express.Router();

router.post("/update", authenticate,updateJackpot);
router.get("/", getJackpot);

export default router;
