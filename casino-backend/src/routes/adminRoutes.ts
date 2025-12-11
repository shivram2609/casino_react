import express, { Router } from "express";
import { getUsers } from '../controllers/adminController';

const router: Router = express.Router();

router.get('/users', getUsers);

export default router; 