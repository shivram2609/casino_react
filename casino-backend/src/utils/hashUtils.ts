// /utils/hashUtils.ts
import crypto from 'crypto';
import User from '../models/userModel';
import UserBalance from '../models/userBalance';

const JWT_SECRET = process.env.JWT_SECRET || "default_secret";
const SECRET_KEY = crypto.createHash('sha256').update(JWT_SECRET).digest('base64').substr(0, 32);

export function generateHash(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}


export const encodeToken = async (userId: number | undefined): Promise<string> => {
  const token = `${userId}-${Date.now()}`;
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', SECRET_KEY, iv);
  let encrypted = cipher.update(token, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return `${iv.toString('hex')}:${encrypted}`;
};

export const decodeToken = (encryptedToken: string): string => {
  const decodedToken = decodeURIComponent(encryptedToken);
  const [ivHex, encrypted] = decodedToken.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', SECRET_KEY, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted; // returns "userId-timestamp"
};

export const isValidToken = async (encryptedToken: string): Promise<boolean> => {
  try {
    const decoded = decodeToken(encryptedToken);
    const [userId, timestampStr] = decoded.split('-');
    const timestamp = parseInt(timestampStr, 10);

    if (isNaN(timestamp) || timestamp > Date.now()) return false;

    const user = await User.findOne({ where: { id: userId } });
    return !!user;
  } catch (err) {
    return false;
  }
};

export const getTokenUser = async (encryptedToken: string): Promise<User | null> => {
  try {
    const decoded = decodeToken(encryptedToken);
    const [userId, timestampStr] = decoded.split('-');
    const timestamp = parseInt(timestampStr, 10);

    if (isNaN(timestamp) || timestamp > Date.now()) return null;

    const user = await User.findByPk(parseInt(userId), {
      include: [{ model: UserBalance, as: 'user_balance' }]
    });
    // const user = await User.findOne({ where: { id: userId }, include: [{ model: UserBalance, as: "user_balance", attributes: ["balance"] }] });
    return user;
  } catch (err) {
    return null;
  }
};