import { NextFunction, Request, Response } from 'express';
import axios from 'axios';
import crypto from 'crypto';
import popokConfig from '../config/popok.config';
import User from '../models/userModel';
import UserBalance from '../models/userBalance';
import UserPopokTransactions from '../models/userPopokTransactions';
import UserPopokRefunds from '../models/userPopokRefunds';
import { encodeToken, getTokenUser } from '../utils/hashUtils';
import fs from 'fs';

// Helper to generate SHA256 hash for PopOk API
function generatePopokHash(time: string, data?: any) {
  let str = popokConfig.privateKey + time;
  if (data) {
    str += JSON.stringify(data);
  }
  return crypto.createHash('sha256').update(str).digest('hex');
}

// Helper to get current time in dd-mm-yyyy hh:mm:ss
function getCurrentTime() {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

// 1. Game List
export const gameListHandler = async (req: Request, res: Response) => {
  try {
    // fs.appendFileSync('popok_gameList.txt', `\n${new Date().toISOString()} - ${JSON.stringify({ body: req.body, query: req.query }, null, 2)}`);
    const time = getCurrentTime();
    const hash = generatePopokHash(time);
    const payload = {
      action: 'gameList',
      platform: parseInt(popokConfig.platform),
      partnerId: parseInt(popokConfig.partnerId),
      currency: 'EUR',
      time,
      hash
    };
    const response = await axios.post('https://st.pokgaming.com/serviceApi.php', payload, { headers: { 'Content-Type': 'application/json' } });
    // let slots = response.data.data.slots;
    // Order by id descending to show latest first
    // slots = slots.sort((a: { id: number }, b: { id: number }) => b.id - a.id);
    res.json(response.data.data);
  } catch (error: any) {
    fs.appendFileSync('popok_errors.txt', `\n${new Date().toISOString()} - gameListHandler\n${JSON.stringify({ error: error?.stack || error?.message || error, body: req.body, query: req.query }, null, 2)}`);
    res.status(500).json({ code: 'failure', message: 'Failed to fetch PopOk games.' });
  }
};

// 2. Get Launcher URL for a game
export const launcherUrlHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    fs.appendFileSync('popok_launcherUrl.txt', `\n${new Date().toISOString()} - ${JSON.stringify({ body: req.body, query: req.query }, null, 2)}`);
    const { gameId } = req.params;
    const time = getCurrentTime();
    const userId = (req as any).user.id; // Ensure `req.user` is correctly set by middleware
    const token = await encodeToken(userId);
    const mode = process.env.POPOK_GAME_MODE || 'real';
    const data = {
      gameMode: mode,
      gameId: gameId,
      lang: 'en',
      token: token,
      // exitURL: process.env.FRONTEND_URL || ''
    };
    const hash = generatePopokHash(time, data); // include data in hash
    const payload = {
      action: 'getLauncherURL',
      platform: parseInt(popokConfig.platform),
      partnerId: parseInt(popokConfig.partnerId),
      time,
      hash,
      data
    };
    const response = await axios.post('https://st.pokgaming.com/serviceApi.php', payload, { headers: { 'Content-Type': 'application/json' } });
    if (response.data.message !== 'ok') {
      res.status(400).json({ code: 'failure', message: response.data.message || 'Failed to fetch launcher URL.' });
      return;
    }
    res.json({ launcherURL: response.data.data.launcherURL });
  } catch (error: any) {
    fs.appendFileSync('popok_errors.txt', `\n${new Date().toISOString()} - launcherUrlHandler\n${JSON.stringify({ error: error?.stack || error?.message || error, body: req.body, query: req.query }, null, 2)}`);
    console.error('Error launcherUrlHandler:', error);
    res.status(500).json({ code: 'failure', message: `Failed to fetch launcher URL.` });
  }
};

// 3. playerInfo
export const playerInfoHandler = async (req: Request, res: Response) => {
  try {
    fs.appendFileSync('popok_playerInfo.txt', `\n${new Date().toISOString()} - ${JSON.stringify({ body: req.body, query: req.query }, null, 2)}`);
    const { externalToken } = req.body;
    // Use getTokenUser to fetch user by token
    const user = await getTokenUser(externalToken);
    if (!user) {
      res.status(400).json({ code: 'invalid.externalToken', message: 'External token is invalid or expired' });
      return;
    }
    res.json({
      country: user.country || 'UK',
      currency: 'EUR',
      balance: parseFloat((user.user_balance?.balance || 0).toString()),
      playerId: user.id.toString()
    });
  } catch (error: any) {
    fs.appendFileSync('popok_errors.txt', `\n${new Date().toISOString()} - playerInfoHandler\n${JSON.stringify({ error: error?.stack || error?.message || error, body: req.body, query: req.query }, null, 2)}`);
    res.status(500).json({ code: 'failure', message: 'Failed to fetch player info.' });
  }
};

// 4. bet
export const betHandler = async (req: Request, res: Response) => {
  try {
    fs.appendFileSync('popok_bet.txt', `\n${new Date().toISOString()} - ${JSON.stringify({ body: req.body, query: req.query }, null, 2)}`);
    const { externalToken, playerId, gameId, transactionId, amount, currency } = req.body;
    if (typeof amount !== 'number' || amount <= 0) {
      res.status(400).json({ code: 'failure', message: 'Amount must be a number greater than zero' });
      return;
    }
    if (currency !== 'EUR') {
      res.status(400).json({ code: 'failure', message: 'Currency must be EUR' });
      return;
    }
    // Use getTokenUser to fetch user by token
    const user = await getTokenUser(externalToken);
    if (!user) {
      res.status(400).json({ code: 'invalid.externalToken', message: 'External token is invalid or expired' });
      return;
    }
    if (user.user_balance.balance < amount) {
      res.status(400).json({ code: 'insufficient.balance', message: 'Insufficient player balance' });
      return;
    }
    // Check for duplicate transaction
    const existing = await UserPopokTransactions.findOne({ where: { transactionId, type: 'bet' } });
    if (existing) {
      res.status(400).json({ code: 'transaction.already.exists', message: 'Duplicate transaction' });
      return;
    }
    // Record transaction first
    const trx = await UserPopokTransactions.create({ userId: user.id, amount: amount, type: 'bet', hash: '', gameSessionId: '', transactionId, roundId: '', gameId });
    // Deduct balance after transaction
    user.user_balance.balance -= amount;
    await user.user_balance.save();
    res.json({ transactionId, externalTrxId: trx.id, balance: user.user_balance.balance });
  } catch (error: any) {
    fs.appendFileSync('popok_errors.txt', `\n${new Date().toISOString()} - betHandler\n${JSON.stringify({ error: error?.stack || error?.message || error, body: req.body, query: req.query }, null, 2)}`);
    res.status(500).json({ code: 'failure', message: 'Failed to process bet.' });
  }
};

// 5. win
export const winHandler = async (req: Request, res: Response) => {
  try {
    fs.appendFileSync('popok_win.txt', `\n${new Date().toISOString()} - ${JSON.stringify({ body: req.body, query: req.query }, null, 2)}`);
    const { externalToken, playerId, gameId, transactionId, amount, currency } = req.body;
    if (typeof amount !== 'number' || amount <= 0) {
      res.status(400).json({ code: 'failure', message: 'Amount must be a number greater than zero' });
      return;
    }
    if (currency !== 'EUR') {
      res.status(400).json({ code: 'failure', message: 'Currency must be EUR' });
      return;
    }
    // Use getTokenUser to fetch user by token
    const user = await getTokenUser(externalToken);
    if (!user || !user.user_balance) {
      res.status(400).json({ code: 'invalid.externalToken', message: 'External token is invalid or expired' });
      return;
    }
    // Find the original bet transaction
    const betTrx = await UserPopokTransactions.findOne({ where: { transactionId, type: 'bet', userId: user.id } });
    if (!betTrx) {
      res.status(400).json({ code: 'invalid.transaction.id', message: 'Unexpected transaction id' });
      return;
    }
    // Check for duplicate transaction
    const existing = await UserPopokTransactions.findOne({ where: { transactionId, type: 'win' } });
    if (existing) {
      res.status(400).json({ code: 'transaction.already.exists', message: 'Duplicate transaction' });
      return;
    }
    // Record transaction first
    const trx = await UserPopokTransactions.create({ userId: user.id, amount: amount, type: 'win', hash: '', gameSessionId: '', transactionId, roundId: '', gameId });
    // Add balance after transaction
    user.user_balance.balance = Number(user.user_balance.balance) + Number(amount);
    await user.user_balance.save();
    res.json({ transactionId, externalTrxId: trx.id, balance: user.user_balance.balance });
    return;
  } catch (error: any) {
    fs.appendFileSync('popok_errors.txt', `\n${new Date().toISOString()} - winHandler\n${JSON.stringify({ error: error?.stack || error?.message || error, body: req.body, query: req.query }, null, 2)}`);
    res.status(500).json({ code: 'failure', message: 'Failed to process win.' });
    return;
  }
};

// 6. cancel
export const cancelHandler = async (req: Request, res: Response) => {
  try {
    fs.appendFileSync('popok_cancel.txt', `\n${new Date().toISOString()} - ${JSON.stringify({ body: req.body, query: req.query }, null, 2)}`);
    const { transactionId, externalToken } = req.body;
    if (!transactionId || !externalToken) {
      res.status(400).json({ code: 'failure', message: 'transactionId and externalToken are required' });
      return;
    }
    // Always get user by token (like other handlers)
    const user = await getTokenUser(externalToken);
    if (!user || !user.user_balance) {
      res.status(400).json({ code: 'invalid.externalToken', message: 'External token is invalid or expired' });
      return;
    }
    // Find the original bet transaction
    const betTrx = await UserPopokTransactions.findOne({ where: { transactionId, type: 'bet', userId: user.id } });
    if (!betTrx) {
      res.status(400).json({ code: 'invalid.transaction.id', message: 'Unexpected transaction id' });
      return;
    }
    // Check if already refunded/canceled
    const existingRefund = await UserPopokRefunds.findOne({ where: { transactionId } });
    if (existingRefund) {
      res.status(400).json({ code: 'transaction.already.cancelled', message: 'Already cancelled' });
      return;
    }

    // Find any existing win transaction for this bet
    const winTrx = await UserPopokTransactions.findOne({ where: { transactionId, type: 'win', userId: user.id } });

    // Create refund record BEFORE updating balance
    const refund = await UserPopokRefunds.create({
      userId: user.id,
      amount: betTrx.amount,
      transactionId,
      hash: '', // No hash for now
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

    res.json({ transactionId, externalTrxId: refund.id, balance: user.user_balance.balance });
  } catch (error: any) {
    fs.appendFileSync('popok_errors.txt', `\n${new Date().toISOString()} - cancelHandler\n${JSON.stringify({ error: error?.stack || error?.message || error, body: req.body, query: req.query }, null, 2)}`);
    res.status(500).json({ code: 'failure', message: 'Failed to process cancel.' });
  }
};

// 7. tournamentWin
export const tournamentWinHandler = async (req: Request, res: Response) => {
  fs.appendFileSync('popok_tournamentWin.txt', `\n${new Date().toISOString()} - ${JSON.stringify({ body: req.body, query: req.query }, null, 2)}`);
  try {
    const { externalToken, playerId, gameId, transactionId, amount, currency } = req.body;
    if (typeof amount !== 'number' || amount <= 0) {
      res.status(400).json({ code: 'failure', message: 'Amount must be a number greater than zero' });
      return;
    }
    if (currency !== 'EUR') {
      res.status(400).json({ code: 'failure', message: 'Currency must be EUR' });
      return;
    }
    if (!externalToken || !playerId || !gameId || !transactionId || !amount || !currency) {
      res.status(400).json({ code: 'failure', message: 'Missing required parameters' });
      return;
    }
    // Get user by token
    const user = await getTokenUser(externalToken);
    if (!user || !user.user_balance) {
      res.status(400).json({ code: 'invalid.externalToken', message: 'External token is invalid or expired' });
      return;
    }
    // Find the original bet transaction
    const betTrx = await UserPopokTransactions.findOne({ where: { transactionId, type: 'bet', userId: user.id } });
    if (!betTrx) {
      res.status(400).json({ code: 'invalid.transaction.id', message: 'Unexpected transaction id' });
      return;
    }
    // Check for duplicate transaction
    const existing = await UserPopokTransactions.findOne({ where: { transactionId, type: 'tournamentWin' } });
    if (existing) {
      res.status(400).json({ code: 'transaction.already.exists', message: 'Duplicate transaction' });
      return;
    }
    // Record transaction first
    const trx = await UserPopokTransactions.create({ userId: user.id, amount, type: 'tournamentWin', hash: '', gameSessionId: '', transactionId, roundId: '', gameId });
    // Add balance after transaction
    user.user_balance.balance = Number(user.user_balance.balance) + Number(amount);
    await user.user_balance.save();
    res.json({ transactionId, externalTrxId: trx.id, balance: user.user_balance.balance });
  } catch (error: any) {
    fs.appendFileSync('popok_errors.txt', `\n${new Date().toISOString()} - tournamentWinHandler\n${JSON.stringify({ error: error?.stack || error?.message || error, body: req.body, query: req.query }, null, 2)}`);
    res.status(500).json({ code: 'failure', message: 'Failed to process tournamentWin.' });
  }
};

// 8. promoWin
export const promoWinHandler = async (req: Request, res: Response) => {
  fs.appendFileSync('popok_promoWin.txt', `\n${new Date().toISOString()} - ${JSON.stringify({ body: req.body, query: req.query }, null, 2)}`);
  try {
    const { externalToken, playerId, gameId, transactionId, amount, currency, externalReferenceId } = req.body;
    if (typeof amount !== 'number' || amount <= 0) {
      res.status(400).json({ code: 'failure', message: 'Amount must be a number greater than zero' });
      return;
    }
    if (currency !== 'EUR') {
      res.status(400).json({ code: 'failure', message: 'Currency must be EUR' });
      return;
    }
    if (!externalToken || !playerId || !gameId || !transactionId || !amount || !currency) {
      res.status(400).json({ code: 'failure', message: 'Missing required parameters' });
      return;
    }
    // Get user by token
    const user = await getTokenUser(externalToken);
    if (!user || !user.user_balance) {
      res.status(400).json({ code: 'invalid.externalToken', message: 'External token is invalid or expired' });
      return;
    }
    // Find the original bet transaction
    const betTrx = await UserPopokTransactions.findOne({ where: { transactionId, type: 'bet', userId: user.id } });
    if (!betTrx) {
      res.status(400).json({ code: 'invalid.transaction.id', message: 'Unexpected transaction id' });
      return;
    }
    // Check for duplicate transaction
    const existing = await UserPopokTransactions.findOne({ where: { transactionId, type: 'promoWin' } });
    if (existing) {
      res.status(400).json({ code: 'transaction.already.exists', message: 'Duplicate transaction' });
      return;
    }
    // Record transaction first
    const trx = await UserPopokTransactions.create({ userId: user.id, amount, type: 'promoWin', hash: '', gameSessionId: '', transactionId, roundId: '', gameId });
    // Add balance after transaction
    user.user_balance.balance = Number(user.user_balance.balance) + Number(amount);
    await user.user_balance.save();
    res.json({ transactionId, externalTrxId: trx.id, balance: user.user_balance.balance });
  } catch (error: any) {
    fs.appendFileSync('popok_errors.txt', `\n${new Date().toISOString()} - promoWinHandler\n${JSON.stringify({ error: error?.stack || error?.message || error, body: req.body, query: req.query }, null, 2)}`);
    res.status(500).json({ code: 'failure', message: 'Failed to process promoWin.' });
  }
};

export const generateNewTokenHandler = async (req: Request, res: Response) => {
  try {
    fs.appendFileSync('popok_generateNewToken.txt', `\n${new Date().toISOString()} - ${JSON.stringify({ body: req.body, query: req.query }, null, 2)}`);
    const { playerId } = req.body;
    if (!playerId) {
      res.status(400).json({ code: 'failure', message: 'playerId is required' });
      return;
    }
    const token = await encodeToken(playerId);
    res.json({ token });
  } catch (error: any) {
    fs.appendFileSync('popok_errors.txt', `\n${new Date().toISOString()} - generateNewTokenHandler\n${JSON.stringify({ error: error?.stack || error?.message || error, body: req.body, query: req.query }, null, 2)}`);
    res.status(500).json({ code: 'failure', message: 'Failed to generate new token.' });
  }
}; 