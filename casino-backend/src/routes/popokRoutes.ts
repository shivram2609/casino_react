import express, { Router, Request, Response, NextFunction } from "express";
import { playerInfoHandler, betHandler, winHandler, cancelHandler, tournamentWinHandler, promoWinHandler, gameListHandler, launcherUrlHandler, generateNewTokenHandler } from '../controllers/popokController';
import { authenticate } from '../middleware/authMiddleware';

const router: Router = express.Router();

router.post('/playerInfo', playerInfoHandler);
router.post('/bet', betHandler);
router.post('/win', winHandler);
router.post('/cancel', cancelHandler);
router.post('/tournamentWin', tournamentWinHandler);
router.post('/promoWin', promoWinHandler);
router.post('/generateNewToken', generateNewTokenHandler);
router.get('/games', gameListHandler);
router.get("/games/:gameId/launcher", authenticate, (req: Request, res: Response, next: NextFunction) => {
    launcherUrlHandler(req, res, next).catch(next); // Explicitly handle errors
});

export default router; 