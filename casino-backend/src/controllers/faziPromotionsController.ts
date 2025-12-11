import { Request, Response } from 'express';
import UserFaziPromotions from '../models/userFaziPromotions';
import { generateSignature } from '../services/faziService';
import fs from 'fs';

// Helper function to generate unique ID
const generateUniqueId = (): string => {
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substring(2);
    return `promo_${timestamp}_${randomStr}`;
};

function logRequest(endpoint: string, body: any) {
    fs.appendFileSync('fazi_promotions_requests.txt', `\n${new Date().toISOString()} - [${endpoint}]\n${JSON.stringify(body, null, 2)}`);
}

function logError(endpoint: string, error: any, body: any) {
    fs.appendFileSync('fazi_promotions_errors.txt', `\n${new Date().toISOString()} - [${endpoint}]\n${error?.stack || error?.message || error}\n${JSON.stringify(body, null, 2)}`);
}

// GET /api/admin/fazi-promotions
export const getFaziPromotions = async (req: Request, res: Response): Promise<void> => {
    logRequest('get-promotions', req.query);
    try {
        const promotions = await UserFaziPromotions.findAll({
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json({
            success: true,
            data: promotions
        });
    } catch (error) {
        logError('get-promotions', error, req.query);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch promotions'
        });
    }
};

// POST /api/admin/fazi-promotions
export const createFaziPromotion = async (req: Request, res: Response): Promise<void> => {
    logRequest('create-promotion', req.body);
    try {
        const {
            name,
            validFrom,
            validTo,
            freeRoundsCount,
            games,
            externalPlayerIds,
            selectAllPlayers,
            betSelection,
            betLevel,
            betValue
        } = req.body;

        // Validate required fields
        if (!name || !validFrom || !validTo ||
            !freeRoundsCount || !games || !betSelection) {
            logError('create-promotion', 'Missing required fields', req.body);
            res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
            return;
        }

        // Validate player selection
        if (selectAllPlayers === undefined) {
            logError('create-promotion', 'selectAllPlayers flag is required', req.body);
            res.status(400).json({
                success: false,
                message: 'Player selection type is required'
            });
            return;
        }

        if (!selectAllPlayers && (!externalPlayerIds || externalPlayerIds.length === 0)) {
            logError('create-promotion', 'External player IDs are required when not selecting all players', req.body);
            res.status(400).json({
                success: false,
                message: 'Please select specific players'
            });
            return;
        }

        // Validate bet selection
        if (betSelection === 'UseBetValue' && (!betValue || betValue <= 0)) {
            logError('create-promotion', 'Bet value is required when using UseBetValue', req.body);
            res.status(400).json({
                success: false,
                message: 'Bet value is required when using UseBetValue'
            });
            return;
        }

        if (betSelection === 'UseBetLevel' && (!betLevel || betLevel <= 0)) {
            logError('create-promotion', 'Bet level is required when using UseBetLevel', req.body);
            res.status(400).json({
                success: false,
                message: 'Bet level is required when using UseBetLevel'
            });
            return;
        }

        // Validate dates
        const validFromDate = new Date(validFrom);
        const validToDate = new Date(validTo);
        const now = new Date();

        // if (validFromDate <= now) {
        //     logError('create-promotion', 'Valid from date must be in the future', req.body);
        //     res.status(400).json({
        //         success: false,
        //         message: 'Valid from date must be in the future'
        //     });
        //     return;
        // }

        if (validToDate <= validFromDate) {
            logError('create-promotion', 'Valid to date must be after valid from date', req.body);
            res.status(400).json({
                success: false,
                message: 'Valid to date must be after valid from date'
            });
            return;
        }

        // Initialize backend parameters
        const integrationType = parseInt(process.env.FAZI_INTEGRATION_TYPE || "152");
        const casinoId = process.env.FAZI_CASINO_ID || "";
        const currency = "EUR";

        // Validate backend configuration
        if (!casinoId) {
            logError('create-promotion', 'Casino ID not configured on server', req.body);
            res.status(500).json({
                success: false,
                message: 'Casino ID not configured on server'
            });
            return;
        }

        // Determine player IDs to use
        let finalPlayerIds: string[] = [];

        if (selectAllPlayers) {
            // Fetch all users (no longer filtering by firstname)
            try {
                const User = (await import('../models/userModel')).default;

                const allUsers = await User.findAll({
                    attributes: ['id']
                });

                finalPlayerIds = allUsers.map(user => user.id.toString());

                if (finalPlayerIds.length === 0) {
                    logError('create-promotion', 'No users found for all players selection', req.body);
                    res.status(400).json({
                        success: false,
                        message: 'No users available for promotion'
                    });
                    return;
                }
            } catch (error) {
                logError('create-promotion', `Failed to fetch all users: ${error}`, req.body);
                res.status(500).json({
                    success: false,
                    message: 'Failed to fetch all users'
                });
                return;
            }
        } else {
            // Use the specific player IDs provided
            finalPlayerIds = externalPlayerIds;
        }

        // Create promotion in FAZI
        const faziResponse = await createFaziPromotionAPI({
            IntegrationType: integrationType,
            CasinoId: casinoId,
            Currency: currency,
            ValidFrom: validFrom,
            ValidTo: validTo,
            FreeRoundsCount: freeRoundsCount,
            Games: games,
            ExternalPlayerIds: finalPlayerIds,
            BetSelection: betSelection,
            BetLevel: betLevel,
            BetValue: betValue
        });

        if (!faziResponse.success) {
            // logError('create-promotion', `FAZI API error: ${faziResponse.message}`, req.body);
            res.status(400).json({
                success: false,
                message: faziResponse.message || 'Failed to create promotion in FAZI'
            });
            return;
        }

        // Store promotion locally
        const promotion = await UserFaziPromotions.create({
            faziPromotionId: faziResponse.data.FaziPromotionId,
            name,
            integrationType,
            casinoId,
            currency,
            validFrom: new Date(validFrom),
            validTo: new Date(validTo),
            freeRoundsCount,
            games,
            externalPlayerIds: finalPlayerIds,
            betSelection,
            betLevel,
            betValue,
            status: 'active'
        });

        res.status(201).json({
            success: true,
            data: promotion
        });
    } catch (error) {
        logError('create-promotion', error, req.body);
        res.status(500).json({
            success: false,
            message: 'Failed to create promotion'
        });
    }
};

// POST /api/admin/fazi-promotions/cancel
export const cancelFaziPromotion = async (req: Request, res: Response): Promise<void> => {
    logRequest('cancel-promotion', req.body);
    try {
        const { faziPromotionId } = req.body;

        if (!faziPromotionId) {
            logError('cancel-promotion', 'FaziPromotionId is required', req.body);
            res.status(400).json({
                success: false,
                message: 'FaziPromotionId is required'
            });
            return;
        }

        // Check if promotion exists locally
        const existingPromotion = await UserFaziPromotions.findOne({
            where: { faziPromotionId }
        });

        if (!existingPromotion) {
            logError('cancel-promotion', 'Promotion not found', req.body);
            res.status(404).json({
                success: false,
                message: 'Promotion not found'
            });
            return;
        }

        if (existingPromotion.status === 'cancelled') {
            logError('cancel-promotion', 'Promotion is already cancelled', req.body);
            res.status(400).json({
                success: false,
                message: 'Promotion is already cancelled'
            });
            return;
        }

        // Cancel promotion in FAZI
        const faziResponse = await cancelFaziPromotionAPI(faziPromotionId);

        if (!faziResponse.success) {
            logError('cancel-promotion', `FAZI API error: ${faziResponse.message}`, req.body);
            res.status(400).json({
                success: false,
                message: faziResponse.message || 'Failed to cancel promotion in FAZI'
            });
            return;
        }

        // Update local status
        await UserFaziPromotions.update(
            { status: 'cancelled' },
            { where: { faziPromotionId } }
        );

        res.status(200).json({
            success: true,
            message: 'Promotion cancelled successfully'
        });
    } catch (error) {
        logError('cancel-promotion', error, req.body);
        res.status(500).json({
            success: false,
            message: 'Failed to cancel promotion'
        });
    }
};

// DELETE /api/admin/fazi-promotions/:id
export const deleteFaziPromotion = async (req: Request, res: Response): Promise<void> => {
    logRequest('delete-promotion', req.params);
    try {
        const { id } = req.params;

        if (!id) {
            logError('delete-promotion', 'Promotion ID is required', req.params);
            res.status(400).json({
                success: false,
                message: 'Promotion ID is required'
            });
            return;
        }

        // Check if promotion exists
        const existingPromotion = await UserFaziPromotions.findByPk(id);

        if (!existingPromotion) {
            logError('delete-promotion', 'Promotion not found', req.params);
            res.status(404).json({
                success: false,
                message: 'Promotion not found'
            });
            return;
        }

        // Only allow deletion of cancelled promotions
        if (existingPromotion.status !== 'cancelled') {
            logError('delete-promotion', 'Only cancelled promotions can be deleted', req.params);
            res.status(400).json({
                success: false,
                message: 'Only cancelled promotions can be deleted'
            });
            return;
        }

        // Delete the promotion from database
        await UserFaziPromotions.destroy({
            where: { id }
        });

        res.status(200).json({
            success: true,
            message: 'Promotion deleted successfully'
        });
    } catch (error) {
        logError('delete-promotion', error, req.params);
        res.status(500).json({
            success: false,
            message: 'Failed to delete promotion'
        });
    }
};

// GET /api/admin/fazi-promotions/potential-bets
export const getPotentialBets = async (req: Request, res: Response): Promise<void> => {
    logRequest('get-potential-bets', req.query);
    try {
        const { gameNames, currency } = req.query;

        if (!gameNames || !currency) {
            logError('get-potential-bets', 'GameNames and Currency are required', req.query);
            res.status(400).json({
                success: false,
                message: 'GameNames and Currency are required'
            });
            return;
        }

        const gameNamesArray = decodeURIComponent(gameNames + "").split(',');

        const potentialBetsResponse = await getPotentialBetsAPI(gameNamesArray, String(currency));

        if (!potentialBetsResponse.success) {
            logError('get-potential-bets', `FAZI API error: ${potentialBetsResponse.message}`, req.query);
            res.status(400).json({
                success: false,
                message: potentialBetsResponse.message || 'Failed to get potential bets'
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: potentialBetsResponse.data
        });
    } catch (error) {
        logError('get-potential-bets', error, req.query);
        res.status(500).json({
            success: false,
            message: 'Failed to get potential bets'
        });
    }
};

// Helper functions for FAZI API calls
async function createFaziPromotionAPI(promotionData: any) {
    try {
        const apiUrl = process.env.FAZI_API_URL;
        const apiKey = process.env.FAZI_API_KEY;
        const secretKey = process.env.FAZI_SECRET_KEY;

        if (!apiUrl || !apiKey || !secretKey) {
            logError('createFaziPromotionAPI', 'Missing FAZI configuration', promotionData);
            return { success: false, message: 'FAZI configuration missing' };
        }

        const signature = generateSignature(JSON.stringify(promotionData));

        const response = await fetch(`${apiUrl}/V2/promotions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Api-Key': apiKey,
                'X-Api-Signature': signature
            },
            body: JSON.stringify(promotionData),
            signal: AbortSignal.timeout(60000) // 60 second timeout
        });

        const responseText = await response.text();
        let data;
        try {
            data = JSON.parse(responseText);
        } catch (error) {
            logError('createFaziPromotionAPI', `Failed to parse JSON response: ${error}. Response body: ${responseText}`, promotionData);
            return { success: false, message: 'Invalid JSON response from FAZI API' };
        }

        if (response.ok) {
            return { success: true, data };
        } else {
            logError('createFaziPromotionAPI', `FAZI API error response: ${JSON.stringify(data)}`, promotionData);
            return { success: false, message: data.Message || 'Failed to create promotion' };
        }
    } catch (error) {
        if (error instanceof Error && error.name === 'TimeoutError') {
            logError('createFaziPromotionAPI', `Request timeout after 60 seconds: ${error.message}`, promotionData);
            return { success: false, message: 'Request timeout - FAZI API took too long to respond' };
        }
        if (error instanceof Error && error.message.includes('fetch failed')) {
            logError('createFaziPromotionAPI', `Network connectivity issue: ${error.message}`, promotionData);
            return { success: false, message: 'Network connectivity issue - unable to reach FAZI API' };
        }
        logError('createFaziPromotionAPI', error, promotionData);
        return { success: false, message: 'Failed to connect to FAZI API' };
    }
}

async function cancelFaziPromotionAPI(faziPromotionId: number) {
    try {
        const apiUrl = process.env.FAZI_API_URL;
        const apiKey = process.env.FAZI_API_KEY;
        const secretKey = process.env.FAZI_SECRET_KEY;

        if (!apiUrl || !apiKey || !secretKey) {
            logError('cancelFaziPromotionAPI', 'Missing FAZI configuration', { faziPromotionId });
            return { success: false, message: 'FAZI configuration missing' };
        }

        const requestBody = { FaziPromotionId: faziPromotionId };
        const signature = generateSignature(JSON.stringify(requestBody));

        const response = await fetch(`${apiUrl}/promotions/cancel`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Api-Key': apiKey,
                'X-Api-Signature': signature
            },
            body: JSON.stringify(requestBody),
            signal: AbortSignal.timeout(60000) // 60 second timeout
        });

        if (response.ok) {
            return { success: true };
        } else {
            const responseText = await response.text();
            let data;
            try {
                data = JSON.parse(responseText);
            } catch (error) {
                logError('cancelFaziPromotionAPI', `Failed to parse JSON response: ${error}. Response body: ${responseText}`, { faziPromotionId });
                return { success: false, message: 'Invalid JSON response from FAZI API' };
            }
            logError('cancelFaziPromotionAPI', `FAZI API error response: ${JSON.stringify(data)}`, { faziPromotionId });
            return { success: false, message: data.Message || 'Failed to cancel promotion' };
        }
    } catch (error) {
        if (error instanceof Error && error.name === 'TimeoutError') {
            logError('cancelFaziPromotionAPI', `Request timeout after 60 seconds: ${error.message}`, { faziPromotionId });
            return { success: false, message: 'Request timeout - FAZI API took too long to respond' };
        }
        if (error instanceof Error && error.message.includes('fetch failed')) {
            logError('cancelFaziPromotionAPI', `Network connectivity issue: ${error.message}`, { faziPromotionId });
            return { success: false, message: 'Network connectivity issue - unable to reach FAZI API' };
        }
        logError('cancelFaziPromotionAPI', error, { faziPromotionId });
        return { success: false, message: 'Failed to connect to FAZI API' };
    }
}

async function getPotentialBetsAPI(gameNames: string[], currency: string) {
    try {
        const apiUrl = process.env.FAZI_API_URL;
        const apiKey = process.env.FAZI_API_KEY;
        const secretKey = process.env.FAZI_SECRET_KEY;

        if (!apiUrl || !apiKey || !secretKey) {
            logError('getPotentialBetsAPI', 'Missing FAZI configuration', { gameNames, currency });
            return { success: false, message: 'FAZI configuration missing' };
        }

        const requestBody = { GameNames: gameNames, Currency: currency };
        console.log('requestBody', JSON.stringify(requestBody));

        const signature = generateSignature(JSON.stringify(requestBody));
        logError('getPotentialBetsAPI', 'apiKey', apiKey);
        logError('getPotentialBetsAPI', 'signature', signature);

        const response = await fetch(`${apiUrl}/promotions/potential-bets`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Api-Key': apiKey,
                'X-Api-Signature': signature
            },
            body: JSON.stringify(requestBody),
            signal: AbortSignal.timeout(60000) // 60 second timeout
        });

        const data = await response.json();

        if (response.ok) {
            return { success: true, data };
        } else {
            logError('getPotentialBetsAPI', `FAZI API error response: ${JSON.stringify(data)}`, { gameNames, currency });
            return { success: false, message: data.Message || 'Failed to get potential bets' };
        }
    } catch (error) {
        if (error instanceof Error && error.name === 'TimeoutError') {
            logError('getPotentialBetsAPI', `Request timeout after 60 seconds: ${error.message}`, { gameNames, currency });
            return { success: false, message: 'Request timeout - FAZI API took too long to respond' };
        }
        if (error instanceof Error && error.message.includes('fetch failed')) {
            logError('getPotentialBetsAPI', `Network connectivity issue: ${error.message}`, { gameNames, currency });
            return { success: false, message: 'Network connectivity issue - unable to reach FAZI API' };
        }
        logError('getPotentialBetsAPI', error, { gameNames, currency });
        return { success: false, message: 'Failed to connect to FAZI API' };
    }
} 