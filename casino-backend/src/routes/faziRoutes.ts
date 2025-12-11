import express, { Router } from "express";
import { authenticateHandler, balanceHandler, betHandler, refundHandler, winHandler, promoWinHandler } from '../controllers/faziController';

const router: Router = express.Router();

router.post('/authenticate', authenticateHandler);
router.post('/balance', balanceHandler);
router.post('/bet', betHandler);
router.post('/refund', refundHandler);
router.post('/win', winHandler);
router.post('/promo-win', promoWinHandler);

export default router; 