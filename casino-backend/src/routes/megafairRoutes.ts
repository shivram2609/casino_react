import express, { Request, Response, Router, RequestHandler } from 'express';
import { authenticateHandler, betResultHandler, refundBetHandler } from '../controllers/megafairController';

const router: Router = express.Router();

router.post('/authenticate.do', authenticateHandler);
router.post('/betresult.do', betResultHandler);
router.post('/refundBet.do', refundBetHandler);

export default router;