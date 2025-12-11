import path from "path";

interface MascotConfig {
    apiUrl: string;
    callerId: number;
    pemFilePath: string;
    bankGroupId: string;
}

const config: MascotConfig = {
    apiUrl: process.env.MASCOT_API_URL || 'https://api.mascot.games/v1/',
    callerId: parseInt(process.env.MASCOT_CALLER_ID || '0'),
    pemFilePath: path.join(process.cwd(), process.env.MASCOT_PEM_FILE_PATH || ''),
    bankGroupId: process.env.MASCOT_BANK_GROUP_ID || 'GoldenBet_EUR'
};

if (!config.apiUrl || !config.pemFilePath) {
    throw new Error('Missing required Mascot configuration. Please check your environment variables.');
}

export default config; 