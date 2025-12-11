import { Request, Response } from 'express';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import mascotConfig from '../config/mascot.config';
import User from '../models/userModel';
import UserBalance from '../models/userBalance';
import UserMascotTransactions from '../models/userMascotTransactions';
import UserMascotRollbacks from '../models/userMascotRollbacks';
import { getTokenUser } from '../utils/hashUtils';

// Helper function to make authenticated requests to Mascot API
async function makeMascotRequest(method: string, params: any) {
    try {
        const pemFile = fs.readFileSync(mascotConfig.pemFilePath);

        const response = await axios.post(mascotConfig.apiUrl, {
            jsonrpc: '2.0',
            id: Math.floor(Math.random() * 1000000),
            method: method,
            params: params
        }, {
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            httpsAgent: new (require('https').Agent)({
                cert: pemFile,
                key: pemFile,
                passphrase: process.env.MASCOT_PEM_PASSPHRASE || ''
            })
        });

        if (response.data.error) {
            throw new Error(`Mascot API Error: ${response.data.error.message}`);
        }

        return response.data.result;
    } catch (error: any) {
        fs.appendFileSync('mascot_errors.txt', `\n${new Date().toISOString()} - makeMascotRequest\n${JSON.stringify({ error: error?.stack || error?.message || error, method, params }, null, 2)}`);
        throw error;
    }
}

// Helper function to log requests
function logRequest(endpoint: string, body: any) {
    fs.appendFileSync('mascot_requests.txt', `\n${new Date().toISOString()} - [${endpoint}]\n${JSON.stringify(body, null, 2)}`);
}

// Helper function to log errors
function logError(endpoint: string, error: any, body: any) {
    fs.appendFileSync('mascot_errors.txt', `\n${new Date().toISOString()} - [${endpoint}]\n${error?.stack || error?.message || error}\n${JSON.stringify(body, null, 2)}`);
}

// Operator API v1 - Get Games List
export const gameListHandler = async (req: Request, res: Response): Promise<void> => {
    logRequest('gameList', req.body);
    try {
        const result = await makeMascotRequest('Game.List', {
            BankGroupId: mascotConfig.bankGroupId
        });

        res.json(result);
    } catch (error) {
        logError('gameList', error, req.body);
        res.status(500).json({ error: 'Failed to fetch Mascot games' });
    }
};

// Operator API v1 - Create Demo Session
export const createDemoSessionHandler = async (req: Request, res: Response): Promise<void> => {
    logRequest('createDemoSession', req.body);
    try {
        const { gameId } = req.body;

        const result = await makeMascotRequest('Session.CreateDemo', {
            GameId: gameId,
            BankGroupId: mascotConfig.bankGroupId,
            StartBalance: 10000, // 100 EUR in cents
            Params: {
                home_url: process.env.FRONTEND_URL || 'https://example.com',
                home_url_target: 'parent',
                language: 'en'
            }
        });

        res.json({ sessionUrl: result.SessionUrl });
    } catch (error) {
        logError('createDemoSession', error, req.body);
        res.status(500).json({ error: 'Failed to create demo session' });
    }
};

// Operator API v1 - Upsert Bank Group
export const setBankGroupHandler = async (req: Request, res: Response): Promise<void> => {
    logRequest('setBankGroup', req.body);
    try {
        const result = await makeMascotRequest('BankGroup.Set', {
            Id: mascotConfig.bankGroupId,
            Currency: "EUR"
        });

        res.json(result);
    } catch (error) {
        logError('setBankGroup', error, req.body);
        res.status(500).json({ error: 'Failed to upsert Bank Group' });
    }
};

// Operator API v1 - Create Live Session
export const createLiveSessionHandler = async (req: Request, res: Response): Promise<void> => {
    logRequest('createLiveSession', { gameId: req.body.gameId, userId: req.body.userId, callerId: mascotConfig.callerId });
    try {
        const { gameId, userId } = req.body;

        // First ensure player exists
        await makeMascotRequest('Player.Set', {
            Id: userId.toString(),
            BankGroupId: mascotConfig.bankGroupId,
            Nick: `Player_${userId}`
        });

        const result = await makeMascotRequest('Session.Create', {
            PlayerId: userId.toString(),
            GameId: gameId,
            RestorePolicy: 'Restore',
            Params: {
                home_url: process.env.FRONTEND_URL || 'https://example.com',
                home_url_target: 'parent',
                language: 'en'
            }
        });

        res.json({ sessionUrl: result.SessionUrl });
    } catch (error) {
        logError('createLiveSession', error, req.body);
        res.status(500).json({ error: 'Failed to create live session' });
    }
};

// Seamless API v2 - Get Balance
export const getBalanceHandler = async (req: Request, res: Response): Promise<void> => {
    logRequest('getBalance', req.body);
    try {
        const { callerId, playerName, currency, gameId, bonusId, sessionId, sessionAlternativeId } = req.body["params"];

        // Validate callerId
        if (callerId !== mascotConfig.callerId) {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: -32602,
                    message: 'Invalid callerId'
                }
            });
            return;
        }

        // Get user by playerName (which should be userId)
        const user = await User.findByPk(parseInt(playerName), {
            include: [{ model: UserBalance, as: 'user_balance' }]
        });

        if (!user || !user.user_balance) {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: -32602,
                    message: 'Player not found'
                }
            });
            return;
        }

        // Convert balance to cents
        const balanceInCents = Math.round(Number(user.user_balance.balance) * 100);

        res.status(200).json({
            jsonrpc: '2.0',
            id: req.body.id,
            result: {
                balance: balanceInCents,
                freeroundsLeft: 0 // Not implemented yet
            }
        });
    } catch (error) {
        logError('getBalance', error, req.body);
        res.status(200).json({
            jsonrpc: '2.0',
            id: req.body.id,
            error: {
                code: -32603,
                message: 'Internal error'
            }
        });
    }
};

// Seamless API v2 - Withdraw and Deposit
export const withdrawAndDepositHandler = async (req: Request, res: Response): Promise<void> => {
    logRequest('withdrawAndDeposit', req.body);
    try {
        const {
            callerId,
            playerName,
            withdraw,
            deposit,
            currency,
            transactionRef,
            gameRoundRef,
            gameId,
            bonusId,
            sessionId,
            sessionAlternativeId,
            reason,
            chargeFreerounds
        } = req.body["params"];

        // Validate callerId
        if (callerId !== mascotConfig.callerId) {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: -32602,
                    message: 'Invalid callerId'
                }
            });
            return;
        }

        // Validate currency
        if (currency !== 'EUR') {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: 2,
                    message: 'Illegal currency'
                }
            });
            return;
        }

        // Validate amounts
        if (withdraw < 0) {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: 4,
                    message: 'Negative withdrawal'
                }
            });
            return;
        }

        if (deposit < 0) {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: 3,
                    message: 'Negative deposit'
                }
            });
            return;
        }

        // Get user
        const user = await User.findByPk(parseInt(playerName), {
            include: [{ model: UserBalance, as: 'user_balance' }]
        });

        if (!user || !user.user_balance) {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: -32602,
                    message: 'Player not found'
                }
            });
            return;
        }

        // Convert amounts from cents to EUR
        const withdrawAmount = withdraw / 100;
        const depositAmount = deposit / 100;

        // Check if user has sufficient balance for withdrawal
        if (withdraw > 0 && user.user_balance.balance < withdrawAmount) {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: 1,
                    message: 'Not enough money'
                }
            });
            return;
        }

        // Check for duplicate transaction
        const existingTransaction = await UserMascotTransactions.findOne({
            where: { transactionRef, type: 'withdrawAndDeposit' }
        });

        if (existingTransaction) {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: -32602,
                    message: 'Transaction already exists'
                }
            });
            return;
        }

        // Record transaction
        await UserMascotTransactions.create({
            userId: user.id,
            amount: depositAmount - withdrawAmount, // Net amount
            type: 'withdrawAndDeposit',
            transactionRef,
            gameRoundRef,
            gameId,
            sessionId,
            sessionAlternativeId,
            reason,
            chargeFreerounds,
            bonusId
        });

        // Update user balance
        user.user_balance.balance = Number(user.user_balance.balance) - withdrawAmount + depositAmount;
        await user.user_balance.save();

        // Return new balance in cents
        const newBalanceInCents = Math.round(Number(user.user_balance.balance) * 100);

        res.status(200).json({
            jsonrpc: '2.0',
            id: req.body.id,
            result: {
                newBalance: newBalanceInCents,
                transactionId: transactionRef,
                freeroundsLeft: 0
            }
        });
    } catch (error) {
        logError('withdrawAndDeposit', error, req.body);
        res.status(200).json({
            jsonrpc: '2.0',
            id: req.body.id,
            error: {
                code: -32603,
                message: 'Internal error'
            }
        });
    }
};

// Seamless API v2 - Rollback Transaction
export const rollbackTransactionHandler = async (req: Request, res: Response): Promise<void> => {
    logRequest('rollbackTransaction', req.body);
    try {
        const {
            callerId,
            playerName,
            transactionRef,
            gameRoundRef,
            gameId,
            bonusId,
            sessionId,
            sessionAlternativeId
        } = req.body["params"];

        // Validate callerId
        if (callerId !== mascotConfig.callerId) {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: -32602,
                    message: 'Invalid callerId'
                }
            });
            return;
        }

        // Get user
        const user = await User.findByPk(parseInt(playerName), {
            include: [{ model: UserBalance, as: 'user_balance' }]
        });

        if (!user || !user.user_balance) {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: -32602,
                    message: 'Player not found'
                }
            });
            return;
        }

        // Check if rollback already exists
        const existingRollback = await UserMascotRollbacks.findOne({
            where: { transactionRef }
        });

        if (existingRollback) {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                result: {}
            });
            return;
        }

        // Find the original transaction
        const originalTransaction = await UserMascotTransactions.findOne({
            where: { transactionRef, type: 'withdrawAndDeposit' }
        });

        if (originalTransaction) {
            // Reverse the transaction
            user.user_balance.balance = Number(user.user_balance.balance) - Number(originalTransaction.amount);
            await user.user_balance.save();
        }

        // Record rollback
        await UserMascotRollbacks.create({
            userId: user.id,
            transactionRef,
            gameRoundRef,
            gameId,
            sessionId,
            sessionAlternativeId,
            bonusId
        });

        res.status(200).json({
            jsonrpc: '2.0',
            id: req.body.id,
            result: {}
        });
    } catch (error) {
        logError('rollbackTransaction', error, req.body);
        res.status(200).json({
            jsonrpc: '2.0',
            id: req.body.id,
            error: {
                code: -32603,
                message: 'Internal error'
            }
        });
    }
};

// Seamless API v2 - Collect Bonus Reward
export const collectBonusRewardHandler = async (req: Request, res: Response): Promise<void> => {
    logRequest('collectBonusReward', req.body);
    try {
        const {
            callerId,
            playerName,
            depositAmount,
            currency,
            transactionRef,
            bonusId,
            gameRoundRef,
            gameId,
            sessionId,
            sessionAlternativeId
        } = req.body;

        // Validate callerId
        if (callerId !== mascotConfig.callerId) {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: -32602,
                    message: 'Invalid callerId'
                }
            });
            return;
        }

        // Validate currency
        if (currency !== 'EUR') {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: 2,
                    message: 'Illegal currency'
                }
            });
            return;
        }

        // Get user
        const user = await User.findByPk(parseInt(playerName), {
            include: [{ model: UserBalance, as: 'user_balance' }]
        });

        if (!user || !user.user_balance) {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: -32602,
                    message: 'Player not found'
                }
            });
            return;
        }

        // Convert amount from cents to EUR
        const rewardAmount = depositAmount / 100;

        // Check for duplicate transaction
        const existingTransaction = await UserMascotTransactions.findOne({
            where: { transactionRef, type: 'bonusReward' }
        });

        if (existingTransaction) {
            res.status(200).json({
                jsonrpc: '2.0',
                id: req.body.id,
                error: {
                    code: -32602,
                    message: 'Transaction already exists'
                }
            });
            return;
        }

        // Record transaction
        await UserMascotTransactions.create({
            userId: user.id,
            amount: rewardAmount,
            type: 'bonusReward',
            transactionRef,
            gameRoundRef,
            gameId,
            sessionId,
            sessionAlternativeId,
            bonusId
        });

        // Update user balance
        user.user_balance.balance = Number(user.user_balance.balance) + rewardAmount;
        await user.user_balance.save();

        res.status(200).json({
            jsonrpc: '2.0',
            id: req.body.id,
            result: {}
        });
    } catch (error) {
        logError('collectBonusReward', error, req.body);
        res.status(200).json({
            jsonrpc: '2.0',
            id: req.body.id,
            error: {
                code: -32603,
                message: 'Internal error'
            }
        });
    }
}; 