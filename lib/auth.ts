import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { IUser } from '@/models/User';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';

export const hashPassword = async (password: string): Promise<string> => {
  return await bcrypt.hash(password, 12);
};

export const comparePassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  return await bcrypt.compare(password, hashedPassword);
};

export const generateToken = (user: IUser): string => {
  const payload = { 
    userId: user._id, 
    email: user.email, 
    role: user.role 
  };
  
  console.log('🔑 Generating token with payload:', payload);
  console.log('🔐 Using JWT_SECRET:', JWT_SECRET ? '[SET]' : '[NOT SET]');
  
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
  console.log('✅ Token generated:', token.substring(0, 50) + '...');
  
  return token;
};

export const verifyToken = (token: string) => {
  try {
    console.log('🔍 Verifying token:', token.substring(0, 50) + '...');
    console.log('🔐 Using JWT_SECRET for verification:', JWT_SECRET ? '[SET]' : '[NOT SET]');
    
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log('✅ Token verified successfully:', decoded);
    return decoded;
  } catch (error) {
    console.log('❌ Token verification failed:', error);
    return null;
  }
};
