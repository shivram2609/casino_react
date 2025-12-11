interface MegafairConfig {
  secretKey: string;
  apiUrl: string;
}

const config: MegafairConfig = {
  secretKey: process.env.MEGAFAIR_SECRET_KEY || '',
  apiUrl: process.env.MEGAFAIR_API_URL || ''
};

if (!config.secretKey || !config.apiUrl) {
  throw new Error('Missing required Megafair configuration. Please check your environment variables.');
}

export default config; 