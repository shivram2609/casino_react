import express, { Router } from "express";
import { getFaziPromotions, createFaziPromotion, cancelFaziPromotion, getPotentialBets, deleteFaziPromotion } from '../controllers/faziPromotionsController';

const router: Router = express.Router();

router.get('/', getFaziPromotions);
router.post('/', createFaziPromotion);
router.post('/cancel', cancelFaziPromotion);
router.delete('/:id', deleteFaziPromotion);
router.get('/potential-bets', getPotentialBets);

export default router; 