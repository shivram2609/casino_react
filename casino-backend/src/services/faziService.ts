import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export const getFaziGames = async () => {
    try {
        // Read the FAZI games JSON file
        const gamesPath = path.join(process.cwd(), 'casino-frontend/public/fazi_games.json');
        const gamesData = fs.readFileSync(gamesPath, 'utf8');
        const games = JSON.parse(gamesData);

        return games;
    } catch (error) {
        console.error('Error loading FAZI games:', error);
        // Fallback to basic games if file not found
        return [
            { "Game": "African Treasure", "Game ID": "AfricanTreasure" },
            { "Game": "Age of Rome", "Game ID": "AgeOfRome" },
            { "Game": "Aloha Charm", "Game ID": "AlohaCharm" },
            { "Game": "Book of Bruno", "Game ID": "BookOfBruno" },
            { "Game": "Crystal Hot 40", "Game ID": "CrystalHot40" }
        ];
    }
};

export const generateSignature = (data: string): string => {
    const secretKey = process.env.FAZI_SECRET_KEY || '';
    return crypto.createHmac('sha256', secretKey).update(data).digest('hex');
}; 