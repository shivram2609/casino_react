import express, { Request, Response, Router, RequestHandler } from 'express';
import { Builder } from 'xml2js';
import { ParsedQs } from 'qs';
import fs from 'fs';
import { getTokenUser, isValidToken } from '../utils/hashUtils';
import UserMFTransactions from '../models/userMFTransactions';
import UserMFRefunds from '../models/userMFRefunds';
import UserBalance from '../models/userBalance';
import User from '../models/userModel';
import crypto from 'crypto';

const xmlBuilder = new Builder({
  rootName: 'EXTSYSTEM',
  headless: true,
  renderOpts: {
    pretty: true,
    newline: '\n',
    indent: '  '
  }
});

interface AuthenticateQueryParams extends ParsedQs {
  hash?: string;
  token?: string;
  gameSessionId?: string;
}

export const authenticateHandler: RequestHandler<{}, any, any, AuthenticateQueryParams> = async (req, res) => {
  try {
    const { hash, token, gameSessionId } = req.query;

    // write to file
    // fs.writeFileSync('authenticate.txt', JSON.stringify(req.query, null, 2));

    // append to file
    fs.appendFileSync('authenticate2.txt', `\n${new Date().toISOString()} - ${JSON.stringify(req.query, null, 2)}`);

    // Error code Description
    // 399 Internal Error
    // 400 Invalid token
    // 500 Invalid hash
    let errorCode = -1;
    let tokenUser = await getTokenUser(token || '');
    if (!hash || !isValidAuthHash(req.query)) {
      errorCode = 500; // Invalid hash
    } else if (!token || !gameSessionId) {
      errorCode = 400; // Invalid token
    } else if (!tokenUser) {
      errorCode = 309; // User does not exist
    }
    if (errorCode !== -1) {
      // If any required parameter is missing, return an error response
      const errorResponse = xmlBuilder.buildObject({
        REQUEST: {
          TOKEN: token || '',
          GAMESESSIONID: gameSessionId || '',
          HASH: hash || ''
        },
        TIME: new Date().toLocaleString('en-US', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric'
        }),
        RESPONSE: {
          RESULT: 'ERROR',
          CODE: errorCode
        }
      });
      res.type('application/xml');
      res.status(200).send(errorResponse);
      return;
    }


    // Get user balance in cents
    const userBalance = (tokenUser?.user_balance?.balance || 0) * 100; // Convert to cents

    // For now, return a success response with mock data
    const successResponse = xmlBuilder.buildObject({
      REQUEST: {
        TOKEN: token,
        GAMESESSIONID: gameSessionId,
        HASH: hash
      },
      TIME: new Date().toLocaleString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric'
      }),
      RESPONSE: {
        RESULT: 'OK',
        USERID: tokenUser?.id,
        USERNAME: tokenUser?.email || 'test.user123',
        FIRSTNAME: tokenUser?.firstname || 'Test',
        LASTNAME: tokenUser?.lastname || 'User',
        EMAIL: tokenUser?.email || 'test@email.com',
        CURRENCY: 'EUR',
        BALANCE: userBalance
      }
    });

    res.type('application/xml');
    res.send(successResponse);
    return;

  } catch (error) {
    console.error('Error processing authenticate:', error);
    // append to file
    fs.appendFileSync('errors.txt', `\n${new Date().toISOString()} - Error processing authenticate\n ${JSON.stringify(error, null, 2)}\n ${JSON.stringify(req.query, null, 2)}`);

    const errorResponse = xmlBuilder.buildObject({
      REQUEST: {
        TOKEN: req.query.token || '',
        GAMESESSIONID: req.query.gameSessionId || '',
        HASH: req.query.hash || ''
      },
      TIME: new Date().toLocaleString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric'
      }),
      RESPONSE: {
        RESULT: 'ERROR',
        CODE: 500
      }
    });
    res.type('application/xml');
    res.status(200).send(errorResponse);
    return;
  }
};

// Validate hash for authenticate.do endpoint
function isValidAuthHash(query: { token?: string; gameSessionId?: string; hash?: string }): boolean {
  const secret = process.env.MEGAFAIR_SECRET_KEY || '';
  // Build the string in the order: token, gameSessionID
  let str = '';
  if (query.token) str += query.token;
  if (query.gameSessionId) str += query.gameSessionId;
  str += secret;
  const md5 = crypto.createHash('md5').update(str).digest('hex');
  return (query.hash || '').toLowerCase() === md5;
}

interface BetResultQueryParams extends ParsedQs {
  hash?: string;
  userId?: string;
  bet?: string;
  win?: string;
  roundId?: string;
  gameId?: string;
  isRoundFinished?: string;
  gameSessionId?: string;
  kind?: string;
}

export const betResultHandler: RequestHandler<{}, any, any, BetResultQueryParams> = async (req, res) => {
  try {
    const {
      hash,
      userId,
      bet,
      win,
      roundId,
      gameId,
      isRoundFinished,
      gameSessionId,
      kind
    } = req.query;

    // append to file
    fs.appendFileSync('betresult.txt', `\n${new Date().toISOString()} - ${JSON.stringify(req.query, null, 2)}`);

    const validHash = isValidBetResultHash(req.query);

    // Validate required parameters
    if (!hash || !validHash || !userId || !roundId || !gameId || !gameSessionId || (!bet && !win)) {
      // append to file
      fs.appendFileSync('errors.txt', `\n${new Date().toISOString()} - isValidBetResultHash validation failed or request parameters incomplete. \n ${JSON.stringify(req.query, null, 2)}`);

      // Build REQUEST object conditionally
      const requestObj: any = {
        USERID: userId,
        ROUNDID: roundId,
        GAMEID: gameId,
        ISROUNDFINISHED: isRoundFinished,
        GAMESESSIONID: gameSessionId,
        HASH: hash
      };
      if (bet) requestObj.BET = bet;
      if (win) requestObj.WIN = win;
      if (kind) requestObj.KIND = kind;

      const errorResponse = xmlBuilder.buildObject({
        REQUEST: requestObj,
        TIME: new Date().toLocaleString('en-US', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric'
        }),
        RESPONSE: {
          RESULT: 'ERROR',
          CODE: 500 // Invalid hash
        }
      });
      res.type('application/xml');
      res.status(200).send(errorResponse);
      return;
    }

    // Find user and their balance
    let user = null;

    // Validate userId is a valid integer
    const parsedUserId = parseInt(userId || '');

    if (userId && !isNaN(-userId) && parsedUserId > 0) {
      user = await User.findByPk(parsedUserId, {
        include: [{ model: UserBalance, as: 'user_balance' }]
      });
    }

    if (!user) {
      // Build REQUEST object conditionally
      const requestObj: any = {
        USERID: userId,
        ROUNDID: roundId,
        GAMEID: gameId,
        ISROUNDFINISHED: isRoundFinished,
        GAMESESSIONID: gameSessionId,
        HASH: hash
      };
      if (bet) requestObj.BET = bet;
      if (win) requestObj.WIN = win;
      if (kind) requestObj.KIND = kind;

      const errorResponse = xmlBuilder.buildObject({
        REQUEST: requestObj,
        TIME: new Date().toLocaleString('en-US', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric'
        }),
        RESPONSE: {
          RESULT: 'ERROR',
          CODE: 310 // Unknown user id
        }
      });
      res.type('application/xml');
      res.status(200).send(errorResponse);
      return;
    }

    // Parse bet/win amount and transaction ID
    let amount = 0;
    let transactionId = '';
    let type: 'bet' | 'win' | undefined;

    if (bet) {
      const [betAmount, betTransactionId] = bet.split('|');
      amount = parseFloat(betAmount);
      transactionId = betTransactionId;
      type = 'bet';
    } else if (win) {
      const [winAmount, winTransactionId] = win.split('|');
      amount = parseFloat(winAmount);
      transactionId = winTransactionId;
      type = 'win';
    } else {
      type = undefined;
    }

    // Check if transaction already exists
    const existingTransaction = await UserMFTransactions.findOne({
      where: {
        transactionId,
        type,
        roundId,
        gameSessionId,
        userId: parseInt(userId)
      }
    });

    if (existingTransaction) {
      // Get the user data for the existing transaction
      const user = await User.findByPk(existingTransaction.userId, {
        include: [{ model: UserBalance, as: 'user_balance' }]
      });

      // Build REQUEST object conditionally
      const requestObj: any = {
        USERID: userId,
        ROUNDID: roundId,
        GAMEID: gameId,
        ISROUNDFINISHED: isRoundFinished,
        GAMESESSIONID: gameSessionId,
        HASH: hash
      };
      if (bet) requestObj.BET = bet;
      if (win) requestObj.WIN = win;
      if (kind) requestObj.KIND = kind;

      // Transaction already processed, return success without affecting balance
      const successResponse = xmlBuilder.buildObject({
        REQUEST: requestObj,
        TIME: new Date().toLocaleString('en-US', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric'
        }),
        RESPONSE: {
          RESULT: 'OK',
          EXTSYSTEMTRANSACTIONID: existingTransaction.id,
          BALANCE: Math.round((user?.user_balance?.balance || 0) * 100) // Convert to cents
        }
      });
      res.type('application/xml');
      res.send(successResponse);
      return;
    }

    // Check for insufficient funds when placing a bet
    if (type === 'bet' && user.user_balance && user.user_balance.balance < amount / 100) {
      // Build REQUEST object conditionally
      const requestObj: any = {
        USERID: userId,
        ROUNDID: roundId,
        GAMEID: gameId,
        ISROUNDFINISHED: isRoundFinished,
        GAMESESSIONID: gameSessionId,
        HASH: hash
      };
      if (bet) requestObj.BET = bet;
      if (win) requestObj.WIN = win;
      if (kind) requestObj.KIND = kind;

      const errorResponse = xmlBuilder.buildObject({
        REQUEST: requestObj,
        TIME: new Date().toLocaleString('en-US', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric'
        }),
        RESPONSE: {
          RESULT: 'ERROR',
          CODE: 300 // Insufficient funds
        }
      });
      res.type('application/xml');
      res.status(200).send(errorResponse);
      return;
    }

    // Create transaction record
    const transaction = await UserMFTransactions.create({
      userId: parseInt(userId),
      amount: amount / 100, // Convert cents to EUR
      type,
      kind: kind || null,
      hash,
      gameSessionId,
      transactionId,
      roundId,
      gameId,
      isRoundFinished: isRoundFinished === '1'
    });

    // Update user balance
    if (user.user_balance) {
      if (type === 'bet') {
        user.user_balance.balance -= amount / 100; // Convert cents to EUR
      } else if (type === 'win') {
        user.user_balance.balance = user.user_balance.balance - 0 + (amount / 100); // Convert cents to EUR
      }
      await user.user_balance.save();
    }

    const successRequestObj: any = {
      USERID: userId,
      ROUNDID: roundId,
      GAMEID: gameId,
      ISROUNDFINISHED: isRoundFinished,
      GAMESESSIONID: gameSessionId,
      HASH: hash
    };
    if (bet) successRequestObj.BET = bet;
    if (win) successRequestObj.WIN = win;
    if (kind) successRequestObj.KIND = kind;

    const successResponse = xmlBuilder.buildObject({
      REQUEST: successRequestObj,
      TIME: new Date().toLocaleString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric'
      }),
      RESPONSE: {
        RESULT: 'OK',
        EXTSYSTEMTRANSACTIONID: transaction.id,
        BALANCE: Math.round((user.user_balance?.balance || 0) * 100) // Convert to cents
      }
    });

    res.type('application/xml');
    res.send(successResponse);

  } catch (error) {
    console.error('Error processing bet result:', error);
    // append to file
    fs.appendFileSync('errors.txt', `\n${new Date().toISOString()} - Error processing bet result\n ${JSON.stringify(error, null, 2)}\n ${JSON.stringify(req.query, null, 2)}`);

    // Build REQUEST object conditionally
    const requestObj: any = {
      USERID: req.query.userId,
      ROUNDID: req.query.roundId,
      GAMEID: req.query.gameId,
      ISROUNDFINISHED: req.query.isRoundFinished,
      GAMESESSIONID: req.query.gameSessionId,
      HASH: req.query.hash
    };
    if (req.query.bet) requestObj.BET = req.query.bet;
    if (req.query.win) requestObj.WIN = req.query.win;
    if (req.query.kind) requestObj.KIND = req.query.kind;

    const errorResponse = xmlBuilder.buildObject({
      REQUEST: requestObj,
      TIME: new Date().toLocaleString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric'
      }),
      RESPONSE: {
        RESULT: 'ERROR',
        CODE: 399 // Internal Error
      }
    });
    res.type('application/xml');
    res.status(200).send(errorResponse);
  }
};

// Validate hash for betresult.do endpoint
function isValidBetResultHash(query: { userId?: string; bet?: string; win?: string; isRoundFinished?: string; roundId?: string; gameId?: string; gameSessionId?: string; hash?: string }): boolean {
  const secret = process.env.MEGAFAIR_SECRET_KEY || '';
  // Order: userId, bet, win, isRoundFinished, roundId, gameId, gameSessionID
  let str = '';
  if (query.userId) str += query.userId;
  if (query.bet) str += query.bet;
  if (query.win) str += query.win;
  if (query.isRoundFinished) str += query.isRoundFinished;
  if (query.roundId) str += query.roundId;
  if (query.gameId) str += query.gameId;
  if (query.gameSessionId) str += query.gameSessionId;
  str += secret;
  const md5 = crypto.createHash('md5').update(str).digest('hex');
  return (query.hash || '').toLowerCase() === md5;
}

interface RefundBetQueryParams extends ParsedQs {
  hash?: string;
  userId?: string;
  casinoTransactionId?: string;
}

export const refundBetHandler: RequestHandler<{}, any, any, RefundBetQueryParams> = async (req, res) => {
  try {
    const { hash, userId, casinoTransactionId } = req.query;

    // append to file
    fs.appendFileSync('refundbet.txt', `\n${new Date().toISOString()} - ${JSON.stringify(req.query, null, 2)}`);

    const validHash = isValidRefundHash(req.query);

    // Validate required parameters
    if (!hash || !validHash || !userId || !casinoTransactionId) {
      // append to file
      fs.appendFileSync('errors.txt', `\n${new Date().toISOString()} - isValidRefundHash validation failed or request parameters incomplete. \n ${JSON.stringify(req.query, null, 2)}`);

      const errorResponse = xmlBuilder.buildObject({
        REQUEST: {
          USERID: userId,
          CASINOTRANSACTIONID: casinoTransactionId,
          HASH: hash
        },
        TIME: new Date().toLocaleString('en-US', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric'
        }),
        RESPONSE: {
          RESULT: 'ERROR',
          CODE: 500 // Invalid hash
        }
      });
      res.type('application/xml');
      res.status(200).send(errorResponse);
      return;
    }

    // Find user and their balance
    let user = null;

    // Validate userId is a valid integer
    const parsedUserId = parseInt(userId || '');

    if (userId && !isNaN(-userId) && parsedUserId > 0) {
      user = await User.findByPk(parsedUserId, {
        include: [{ model: UserBalance, as: 'user_balance' }]
      });
    }

    if (!user) {
      const errorResponse = xmlBuilder.buildObject({
        REQUEST: {
          USERID: userId,
          CASINOTRANSACTIONID: casinoTransactionId,
          HASH: hash
        },
        TIME: new Date().toLocaleString('en-US', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric'
        }),
        RESPONSE: {
          RESULT: 'ERROR',
          CODE: 310 // Unknown user id
        }
      });
      res.type('application/xml');
      res.status(200).send(errorResponse);
      return;
    }

    // Find original transaction
    const originalTransaction = await UserMFTransactions.findOne({
      where: {
        transactionId: casinoTransactionId,
        userId: parseInt(userId)
      }
    });

    if (!originalTransaction) {
      const errorResponse = xmlBuilder.buildObject({
        REQUEST: {
          USERID: userId,
          CASINOTRANSACTIONID: casinoTransactionId,
          HASH: hash
        },
        TIME: new Date().toLocaleString('en-US', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric'
        }),
        RESPONSE: {
          RESULT: 'ERROR',
          CODE: 302 // Unknown transaction id
        }
      });
      res.type('application/xml');
      res.status(200).send(errorResponse);
      return;
    }

    // Check if refund already exists
    const existingRefund = await UserMFRefunds.findOne({
      where: {
        transactionId: casinoTransactionId
      }
    });

    if (existingRefund) {
      // Refund already processed, return success without affecting balance
      const successResponse = xmlBuilder.buildObject({
        REQUEST: {
          USERID: userId,
          CASINOTRANSACTIONID: casinoTransactionId,
          HASH: hash
        },
        TIME: new Date().toLocaleString('en-US', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric'
        }),
        RESPONSE: {
          RESULT: 'OK',
          EXTSYSTEMTRANSACTIONID: existingRefund.id,
          BALANCE: Math.round((user.user_balance?.balance || 0) * 100) // Convert to cents
        }
      });
      res.type('application/xml');
      res.send(successResponse);
      return;
    }

    // Find any existing win transaction for this bet
    const winTransaction = await UserMFTransactions.findOne({
      where: {
        transactionId: casinoTransactionId,
        type: 'win',
        userId: parseInt(userId)
      }
    });

    // Create refund record
    const refund = await UserMFRefunds.create({
      userId: parseInt(userId),
      amount: originalTransaction.amount, // This is already in EUR from the original transaction
      transactionId: casinoTransactionId,
      hash
    });

    // Update user balance
    if (user.user_balance) {
      // Convert both values to numbers and ensure proper decimal handling
      const currentBalance = parseFloat(user.user_balance.balance.toString());
      const refundAmount = parseFloat(originalTransaction.amount.toString());

      // Calculate balance adjustment
      let balanceAdjustment = refundAmount; // Always refund the bet amount

      // If there was a win transaction, deduct it from the balance
      if (winTransaction) {
        const winAmount = parseFloat(winTransaction.amount.toString());
        balanceAdjustment -= winAmount;
      }

      user.user_balance.balance = parseFloat((currentBalance + balanceAdjustment).toFixed(2));
      await user.user_balance.save();
    }

    const successResponse = xmlBuilder.buildObject({
      REQUEST: {
        USERID: userId,
        CASINOTRANSACTIONID: casinoTransactionId,
        HASH: hash
      },
      TIME: new Date().toLocaleString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric'
      }),
      RESPONSE: {
        RESULT: 'OK',
        EXTSYSTEMTRANSACTIONID: refund.id,
        BALANCE: Math.round(parseFloat(user.user_balance?.balance.toString()) * 100) // Convert EUR to cents for response
      }
    });

    res.type('application/xml');
    res.send(successResponse);

  } catch (error) {
    console.error('Error processing refund:', error);
    // append to file
    fs.appendFileSync('errors.txt', `\n${new Date().toISOString()} - Error processing refund\n ${JSON.stringify(error, null, 2)}\n ${JSON.stringify(req.query, null, 2)}`);
    const errorResponse = xmlBuilder.buildObject({
      REQUEST: {
        USERID: req.query.userId,
        CASINOTRANSACTIONID: req.query.casinoTransactionId,
        HASH: req.query.hash
      },
      TIME: new Date().toLocaleString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric'
      }),
      RESPONSE: {
        RESULT: 'ERROR',
        CODE: 399 // Internal Error
      }
    });
    res.type('application/xml');
    res.status(200).send(errorResponse);
  }
};

// Validate hash for refundBet.do endpoint
function isValidRefundHash(query: { userId?: string; casinoTransactionId?: string; hash?: string }): boolean {
  const secret = process.env.MEGAFAIR_SECRET_KEY || '';
  // Order: userId, casinoTransactionId
  let str = '';
  if (query.userId) str += query.userId;
  if (query.casinoTransactionId) str += query.casinoTransactionId;
  str += secret;
  const md5 = crypto.createHash('md5').update(str).digest('hex');
  return (query.hash || '').toLowerCase() === md5;
}