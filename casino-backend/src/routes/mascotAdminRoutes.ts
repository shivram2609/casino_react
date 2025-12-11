import express, { Router } from "express";
import {
    setBankGroupHandler
} from '../controllers/mascotController';

const router: Router = express.Router();

// Operator API v1 endpoints
router.post('/bank-group', setBankGroupHandler);

export default router; 