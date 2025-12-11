import express from "express";
import { saveActivity, getActivity, saveProfile } from "../controllers/activityController";
import { authenticate } from "../middleware/authMiddleware";

const router = express.Router();

router.post("/save", authenticate, saveActivity);
router.post("/save-user-profile", authenticate, saveProfile);
router.get("/", authenticate, getActivity);

export default router;
