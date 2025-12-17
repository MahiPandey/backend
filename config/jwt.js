import dotenv from 'dotenv';

dotenv.config();

export const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key';
export const JWT_EXPIRE = process.env.JWT_EXPIRE || '7d';

