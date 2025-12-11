import express from "express";
import { subscribeUser } from "../controllers/subscriberController";

const router = express.Router();

// ✅ Use `subscribeUser` properly
router.post("/", subscribeUser);

export default router;
