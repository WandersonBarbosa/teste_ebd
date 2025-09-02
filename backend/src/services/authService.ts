import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { AuthUtils, type JWTPayload } from '../utils/auth.js';
import type { CreateUser, Login } from '../types/schemas.js';

export class AuthService {
  static async register(userData: CreateUser) {
    const existingUser = await db.select().from(users).where(eq(users.email, userData.email)).limit(1);
    
    if (existingUser.length > 0) {
      throw new Error('Email já cadastrado');
    }

    const passwordHash = await AuthUtils.hashPassword(userData.password);
    
    const [newUser] = await db.insert(users).values({
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      role: userData.role,
      passwordHash,
    }).returning({
      id: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      role: users.role,
      active: users.active,
      createdAt: users.createdAt,
    });

    const payload: JWTPayload = {
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
    };

    const token = AuthUtils.generateToken(payload);
    const refreshToken = AuthUtils.generateRefreshToken(payload);

    return {
      user: newUser,
      token,
      refreshToken,
    };
  }

  static async login(credentials: Login) {
    const [user] = await db.select().from(users).where(eq(users.email, credentials.email)).limit(1);
    
    if (!user) {
      throw new Error('Email ou senha inválidos');
    }

    if (!user.active) {
      throw new Error('Usuário inativo');
    }

    const isPasswordValid = await AuthUtils.comparePassword(credentials.password, user.passwordHash);
    
    if (!isPasswordValid) {
      throw new Error('Email ou senha inválidos');
    }

    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const token = AuthUtils.generateToken(payload);
    const refreshToken = AuthUtils.generateRefreshToken(payload);

    const { passwordHash, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      token,
      refreshToken,
    };
  }

  static async refreshToken(token: string) {
    try {
      const payload = AuthUtils.verifyToken(token);
      
      const [user] = await db.select().from(users).where(eq(users.id, payload.userId)).limit(1);
      
      if (!user || !user.active) {
        throw new Error('Usuário não encontrado ou inativo');
      }

      const newPayload: JWTPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
      };

      const newToken = AuthUtils.generateToken(newPayload);
      const newRefreshToken = AuthUtils.generateRefreshToken(newPayload);

      return {
        token: newToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      throw new Error('Token inválido');
    }
  }

  static async getUserById(userId: string) {
    const [user] = await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      role: users.role,
      active: users.active,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    }).from(users).where(eq(users.id, userId)).limit(1);

    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    return user;
  }
}