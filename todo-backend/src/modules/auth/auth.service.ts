import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../user/user.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { ENV } from '../../config/env.js';
import { RegisterInput, LoginInput } from './auth.validation.js';

export interface TokenPayload {
  id: string;
  email: string;
  name: string;
}

export class AuthService {
  private static generateToken(payload: TokenPayload): string {
    return jwt.sign(payload, ENV.SESSION_SECRET, {
      expiresIn: '7d',
    });
  }

  public static async register(
    data: RegisterInput
  ): Promise<{ user: IUser; token: string }> {
    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      throw new ApiError(409, 'An account with this email already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);

    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash,
    });

    const token = this.generateToken({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    });

    return { user, token };
  }

  public static async login(
    data: LoginInput
  ): Promise<{ user: IUser; token: string }> {
    const user = await User.findOne({ email: data.email }).select('+passwordHash');
    if (!user) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const isMatch = await user.comparePassword(data.password);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const token = this.generateToken({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    });

    return { user, token };
  }

  public static async getMe(userId: string): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    return user;
  }
}

