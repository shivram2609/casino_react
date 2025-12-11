import express, { Router } from "express";
import {
    gameListHandler,
    createDemoSessionHandler,
    createLiveSessionHandler,
    getBalanceHandler,
    withdrawAndDepositHandler,
    rollbackTransactionHandler,
    collectBonusRewardHandler,
    setBankGroupHandler
} from '../controllers/mascotController';

const router: Router = express.Router();

// Operator API v1 endpoints
router.get('/games', gameListHandler);
router.post('/bank-group', setBankGroupHandler);
router.post('/demo-session', createDemoSessionHandler);
router.post('/live-session', createLiveSessionHandler);

// Seamless API v2 endpoints (JSON-RPC 2.0)
router.post('/seamless-kali', async (req, res) => {
    const { method } = req.body;

    switch (method) {
        case 'getBalance':
            await getBalanceHandler(req, res);
            break;
        case 'withdrawAndDeposit':
            await withdrawAndDepositHandler(req, res);
            break;
        case 'rollbackTransaction':
            await rollbackTransactionHandler(req, res);
            break;
        case 'collectBonusReward':
            await collectBonusRewardHandler(req, res);
            break;
        default:
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: -32601,
                    message: 'Method not found'
                }
            });
    }
});

export default router; 