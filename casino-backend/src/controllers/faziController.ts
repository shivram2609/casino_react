import { Request, Response } from 'express';
import { getTokenUser, encodeToken } from '../utils/hashUtils';
import UserFaziTransactions from '../models/userFaziTransactions';
import UserFaziRefunds from '../models/userFaziRefunds';
import UserFaziPromotions from '../models/userFaziPromotions';
import fs from 'fs';
import faziConfig from '../config/fazi.config';

const SUCCESS = 200;
const BAD_PARAMETERS = 1001;
const NON_EXISTING_USER = 2001;
const TOKEN_EXPIRED = 6004;
const INSUFFICIENT_FUNDS = 7003;
const TRANSACTION_EXISTS = 7000;
const BET_DOES_NOT_EXIST = 7001;
const BET_ALREADY_CANCELED = 7002;
const GENERAL_ERROR = 9999;

function logRequest(endpoint: string, body: any) {
    fs.appendFileSync('fazi_requests.txt', `\n${new Date().toISOString()} - [${endpoint}]\n${JSON.stringify(body, null, 2)}`);
}
function logError(endpoint: string, error: any, body: any) {
    fs.appendFileSync('fazi_errors.txt', `\n${new Date().toISOString()} - [${endpoint}]\n${error?.stack || error?.message || error}\n${JSON.stringify(body, null, 2)}`);
}

// POST /api/integration/authenticate
export const authenticateHandler = async (req: Request, res: Response): Promise<void> => {
    logRequest('authenticate', req.body);
    try {
        const { token, gameCode, gameProviderKey } = req.body;
        if (!token || !gameCode || !gameProviderKey) {
            logError('authenticate', 'Missing required field', req.body);
            res.status(200).json({
                result: null,
                message: 'Missing required fields',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        if (gameProviderKey !== faziConfig.providerKey) {
            logError('authenticate', 'Invalid gameProviderKey', req.body);
            res.status(200).json({
                result: null,
                message: 'Invalid gameProviderKey',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        const user = await getTokenUser(token);
        if (!user) {
            logError('authenticate', 'User not found or Expired Token', req.body);
            res.status(200).json({
                result: null,
                message: 'User not found or Expired Token',
                responseCode: TOKEN_EXPIRED
            });
            return;
        }
        // Generate new session token for the user
        const newToken = await encodeToken(user.id);
        res.status(200).json({
            result: {
                currency: 'EUR',
                totalBalance: Math.round(Number(user.user_balance?.balance || 0) * 100), // cents
                userName: user.email,
                gender: null,
                country: user.country || null,
                userId: user.id.toString(),
                token: newToken
            },
            message: 'Success',
            responseCode: SUCCESS
        });
    } catch (error) {
        logError('authenticate', error, req.body);
        res.status(200).json({
            result: null,
            message: 'Internal error',
            responseCode: GENERAL_ERROR
        });
    }
};

// POST /api/integration/balance
export const balanceHandler = async (req: Request, res: Response): Promise<void> => {
    logRequest('balance', req.body);
    try {
        const { token, userId, gameProviderKey } = req.body;
        if (!token || !userId || !gameProviderKey) {
            logError('balance', 'Missing required field', req.body);
            res.status(200).json({
                result: null,
                message: 'Missing required fields',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        if (gameProviderKey !== faziConfig.providerKey) {
            logError('balance', 'Invalid gameProviderKey', req.body);
            res.status(200).json({
                result: null,
                message: 'Invalid gameProviderKey',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        const user = await getTokenUser(token);
        if (!user || user.id.toString() != userId) {
            logError('balance', 'User not found or Expired Token', req.body);
            res.status(200).json({
                result: null,
                message: 'User not found or Expired Token',
                responseCode: TOKEN_EXPIRED
            });
            return;
        }
        res.status(200).json({
            result: {
                balance: Math.round(Number(user.user_balance?.balance || 0) * 100), // cents
                currency: 'EUR'
            },
            message: 'Success',
            responseCode: SUCCESS
        });
    } catch (error) {
        logError('balance', error, req.body);
        res.status(200).json({
            result: null,
            message: 'Internal error',
            responseCode: GENERAL_ERROR
        });
    }
};

// POST /api/integration/bet
export const betHandler = async (req: Request, res: Response): Promise<void> => {
    logRequest('bet', req.body);
    try {
        const { token, userId, gameProviderKey, roundId, transactionId, currency, amount } = req.body;
        if (!token || !userId || !gameProviderKey || !roundId || !transactionId || !currency || typeof amount !== 'number') {
            logError('bet', 'Missing required fields', req.body);
            res.status(200).json({
                result: null,
                message: 'Missing required fields',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        if (gameProviderKey !== faziConfig.providerKey) {
            logError('bet', 'Invalid gameProviderKey', req.body);
            res.status(200).json({
                result: null,
                message: 'Invalid gameProviderKey',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        if (typeof amount !== 'number' || amount < 0) {
            res.status(200).json({
                result: null,
                message: 'Amount must be a number not less than zero',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        const user = await getTokenUser(token);
        if (!user || user.id.toString() != userId) {
            logError('bet', 'User not found or Expired Token', req.body);
            res.status(200).json({
                result: null,
                message: 'User not found or Expired Token',
                responseCode: TOKEN_EXPIRED
            });
            return;
        }

        // Convert cents to EUR for storage
        const betAmount = amount / 100;
        if ((user.user_balance?.balance || 0) < betAmount) {
            logError('bet', 'Insufficient funds', req.body);
            res.status(200).json({
                result: null,
                message: 'Insufficient funds',
                responseCode: INSUFFICIENT_FUNDS
            });
            return;
        }
        // Check for duplicate transaction
        const existing = await UserFaziTransactions.findOne({ where: { transactionId, type: 'bet' } });
        if (existing) {
            logError('bet', 'Transaction already exists', req.body);
            res.status(200).json({
                result: {
                    balance: Math.round(Number(user.user_balance?.balance || 0) * 100),
                    currency: 'EUR',
                    extTransactionId: existing.id.toString()
                },
                message: 'Transaction already exists',
                responseCode: TRANSACTION_EXISTS
            });
            return;
        }
        // Record transaction
        const trx = await UserFaziTransactions.create({
            userId: user.id,
            amount: betAmount,
            type: 'bet',
            hash: '',
            gameSessionId: '',
            transactionId,
            roundId,
            gameId: req.body.gameCode || ''
        });
        user.user_balance.balance -= betAmount;
        await user.user_balance.save();
        res.status(200).json({
            result: {
                balance: Math.round(Number(user.user_balance?.balance || 0) * 100),
                currency: 'EUR',
                extTransactionId: trx.id.toString()
            },
            message: 'Success',
            responseCode: SUCCESS
        });
    } catch (error) {
        logError('bet', error, req.body);
        res.status(200).json({
            result: null,
            message: 'Internal error',
            responseCode: GENERAL_ERROR
        });
    }
};

// POST /api/integration/win
export const winHandler = async (req: Request, res: Response): Promise<void> => {
    logRequest('win', req.body);
    try {
        const { token, userId, gameProviderKey, roundId, transactionId, currency, amount, jackpotWin } = req.body;
        if (!token || !userId || !gameProviderKey || !roundId || !transactionId || !currency || typeof amount !== 'number' || typeof jackpotWin !== 'number') {
            logError('win', 'Missing required fields', req.body);
            res.status(200).json({
                result: null,
                message: 'Missing required fields',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        if (gameProviderKey !== faziConfig.providerKey) {
            logError('win', 'Invalid gameProviderKey', req.body);
            res.status(200).json({
                result: null,
                message: 'Invalid gameProviderKey',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        if (typeof amount !== 'number' || amount < 0) {
            res.status(200).json({
                result: null,
                message: 'Amount must be a number not less than zero',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        if (typeof jackpotWin !== 'number' || jackpotWin < 0) {
            res.status(200).json({
                result: null,
                message: 'jackpotWin must be a number not less than zero',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        const user = await getTokenUser(token);
        if (!user || user.id.toString() != userId) {
            logError('win', 'User not found or Expired Token', req.body);
            res.status(200).json({
                result: null,
                message: 'User not found or Expired Token',
                responseCode: TOKEN_EXPIRED
            });
            return;
        }
        // Find the original bet transaction
        const betTrx = await UserFaziTransactions.findOne({ where: { roundId, type: 'bet', userId: user.id } });
        if (!betTrx) {
            logError('win', 'Bet does not exist', req.body);
            res.status(200).json({
                result: null,
                message: 'Bet does not exist',
                responseCode: BET_DOES_NOT_EXIST
            });
            return;
        }
        // Check for duplicate transaction
        const existing = await UserFaziTransactions.findOne({ where: { transactionId, type: 'win' } });
        if (existing) {
            logError('win', 'Transaction already exists', req.body);
            res.status(200).json({
                result: {
                    balance: Math.round(Number(user.user_balance?.balance || 0) * 100),
                    currency: 'EUR',
                    extTransactionId: existing.id.toString()
                },
                message: 'Transaction already exists',
                responseCode: TRANSACTION_EXISTS
            });
            return;
        }
        // Convert cents to EUR for storage
        const winAmount = (amount + jackpotWin) / 100;
        const trx = await UserFaziTransactions.create({
            userId: user.id,
            amount: winAmount,
            type: 'win',
            hash: '',
            gameSessionId: '',
            transactionId,
            roundId,
            gameId: req.body.gameCode || ''
        });
        user.user_balance.balance = Number(user.user_balance.balance) + Number(winAmount);
        await user.user_balance.save();
        res.status(200).json({
            result: {
                balance: Math.round(Number(user.user_balance?.balance || 0) * 100),
                currency: 'EUR',
                extTransactionId: trx.id.toString()
            },
            message: 'Success',
            responseCode: SUCCESS
        });
    } catch (error) {
        logError('win', error, req.body);
        res.status(200).json({
            result: null,
            message: 'Internal error',
            responseCode: GENERAL_ERROR
        });
    }
};

// POST /api/integration/refund
export const refundHandler = async (req: Request, res: Response): Promise<void> => {
    logRequest('refund', req.body);
    try {
        const { token, userId, gameProviderKey, originalTransactionId } = req.body;
        if (!token || !userId || !gameProviderKey || !originalTransactionId) {
            logError('refund', 'Missing required fields', req.body);
            res.status(200).json({
                result: null,
                message: 'Missing required fields',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        if (gameProviderKey !== faziConfig.providerKey) {
            logError('refund', 'Invalid gameProviderKey', req.body);
            res.status(200).json({
                result: null,
                message: 'Invalid gameProviderKey',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        const user = await getTokenUser(token);
        if (!user || user.id.toString() != userId) {
            logError('refund', 'User not found or Expired Token', req.body);
            res.status(200).json({
                result: null,
                message: 'User not found or Expired Token',
                responseCode: TOKEN_EXPIRED
            });
            return;
        }
        // Find the original bet transaction
        const betTrx = await UserFaziTransactions.findOne({ where: { transactionId: originalTransactionId, type: 'bet', userId: user.id } });
        if (!betTrx) {
            logError('refund', 'Bet does not exist', req.body);
            res.status(200).json({
                result: null,
                message: 'Bet does not exist',
                responseCode: BET_DOES_NOT_EXIST
            });
            return;
        }
        // Check if already refunded
        const existingRefund = await UserFaziRefunds.findOne({ where: { transactionId: originalTransactionId } });
        if (existingRefund) {
            logError('refund', 'Bet already canceled', req.body);
            res.status(200).json({
                result: {
                    balance: Math.round(Number(user.user_balance?.balance || 0) * 100),
                    currency: 'EUR'
                },
                message: 'Bet already canceled',
                responseCode: BET_ALREADY_CANCELED
            });
            return;
        }

        // Find any existing win transaction for this bet
        const winTrx = await UserFaziTransactions.findOne({ where: { transactionId: originalTransactionId, type: 'win', userId: user.id } });

        // Create refund record
        await UserFaziRefunds.create({
            userId: user.id,
            amount: betTrx.amount,
            transactionId: originalTransactionId,
            hash: ''
        });

        // Calculate balance adjustment
        let balanceAdjustment = Number(betTrx.amount); // Always refund the bet amount

        // If there was a win transaction, deduct it from the balance
        if (winTrx) {
            balanceAdjustment -= Number(winTrx.amount);
        }

        // Update user balance
        user.user_balance.balance = Number(user.user_balance.balance) + balanceAdjustment;
        await user.user_balance.save();
        res.status(200).json({
            result: {
                balance: Math.round(Number(user.user_balance?.balance || 0) * 100),
                currency: 'EUR'
            },
            message: 'Success',
            responseCode: SUCCESS
        });
    } catch (error) {
        logError('refund', error, req.body);
        res.status(200).json({
            result: null,
            message: 'Internal error',
            responseCode: GENERAL_ERROR
        });
    }
};

// POST /api/integration/promo-win
export const promoWinHandler = async (req: Request, res: Response): Promise<void> => {
    logRequest('promo-win', req.body);
    try {
        const { token, userId, gameCode, gameProviderKey, promotionId, transactionId, currency, amount } = req.body;
        if (!token || !userId || !gameCode || !gameProviderKey || !promotionId || !transactionId || !currency || typeof amount !== 'number') {
            logError('promo-win', 'Missing required fields', req.body);
            res.status(200).json({
                result: null,
                message: 'Missing required fields',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        if (gameProviderKey !== faziConfig.providerKey) {
            logError('promo-win', 'Invalid gameProviderKey', req.body);
            res.status(200).json({
                result: null,
                message: 'Invalid gameProviderKey',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        if (typeof amount !== 'number' || amount < 0) {
            res.status(200).json({
                result: null,
                message: 'Amount must be a number not less than zero',
                responseCode: BAD_PARAMETERS
            });
            return;
        }
        const user = await getTokenUser(token);
        if (!user || user.id.toString() != userId) {
            logError('promo-win', 'User not found or Expired Token', req.body);
            res.status(200).json({
                result: null,
                message: 'User not found or Expired Token',
                responseCode: TOKEN_EXPIRED
            });
            return;
        }

        // Check if promotion exists
        const promotion = await UserFaziPromotions.findOne({ where: { faziPromotionId: parseInt(promotionId) } });
        if (!promotion) {
            logError('promo-win', 'Promotion not found', req.body);
            res.status(200).json({
                result: null,
                message: 'Promotion not found',
                responseCode: 8001 // PromotionNotFound
            });
            return;
        }

        // Check for duplicate transaction
        const existing = await UserFaziTransactions.findOne({ where: { transactionId, type: 'promotion' } });
        if (existing) {
            logError('promo-win', 'Transaction already exists', req.body);
            res.status(200).json({
                result: {
                    balance: Math.round(Number(user.user_balance?.balance || 0) * 100),
                    currency: 'EUR',
                    extTransactionId: existing.id.toString()
                },
                message: 'Transaction already exists',
                responseCode: TRANSACTION_EXISTS
            });
            return;
        }

        // Convert cents to EUR for storage
        const winAmount = amount / 100;
        const trx = await UserFaziTransactions.create({
            userId: user.id,
            amount: winAmount,
            type: 'promotion',
            hash: '',
            gameSessionId: '',
            transactionId,
            roundId: promotionId,
            gameId: gameCode
        });

        user.user_balance.balance = Number(user.user_balance.balance) + Number(winAmount);
        await user.user_balance.save();

        res.status(200).json({
            result: {
                balance: Math.round(Number(user.user_balance?.balance || 0) * 100),
                currency: 'EUR',
                extTransactionId: trx.id.toString()
            },
            message: 'Success',
            responseCode: SUCCESS
        });
    } catch (error) {
        logError('promo-win', error, req.body);
        res.status(200).json({
            result: null,
            message: 'Internal error',
            responseCode: GENERAL_ERROR
        });
    }
}; 