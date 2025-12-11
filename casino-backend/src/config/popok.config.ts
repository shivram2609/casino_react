interface PopokConfig {
  platform: string;
  partnerId: string;
  privateKey: string;
}

const config: PopokConfig = {
  platform: process.env.POPOK_PLATFORM || '',
  partnerId: process.env.POPOK_PARTNER_ID || '',
  privateKey: process.env.POPOK_PRIVATE_KEY || ''
};

if (!config.platform || !config.partnerId || !config.privateKey) {
  throw new Error('Missing required Popok configuration. Please check your environment variables.');
}

export default config; 