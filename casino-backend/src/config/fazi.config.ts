interface FaziConfig {
    providerKey: string;
}

const config: FaziConfig = {
    providerKey: process.env.FAZI_PROVIDER_KEY || ''
};

if (!config.providerKey) {
    throw new Error('Missing required Fazi configuration. Please check your environment variables.');
}

export default config; 