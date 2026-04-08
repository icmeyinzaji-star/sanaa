import { Request, Response, NextFunction } from 'express';
import { supabase } from '../config/database';
import { generateTokens, verifyRefreshToken } from '../middleware/auth';
import { asyncHandler, UnauthorizedError, ConflictError, NotFoundError } from '../middleware/errorHandler';
import { User, CreateUserDTO, LoginDTO, AuthResponse, UpdateUserDTO } from '../types';
import { logger } from '../utils/logger';

const getUserWithProfile = async (userId: string): Promise<User | null> => {
  try {
    const { data: authUser, error: authError } = await supabase.auth.admin.getUserById(userId);

    if (authError || !authUser.user) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (profileError && profileError.code !== 'PGRST116') {
      logger.error('Error fetching profile:', profileError);
    }

    return {
      id: authUser.user.id,
      email: authUser.user.email!,
      full_name: profile?.full_name || authUser.user.user_metadata?.full_name,
      avatar_url: profile?.avatar_url || authUser.user.user_metadata?.avatar_url,
      phone_number: authUser.user.user_metadata?.phone_number, // Not stored in profiles table
      country_code: profile?.country || authUser.user.user_metadata?.country_code || 'CD',
      language_preference: profile?.language || authUser.user.user_metadata?.language_preference || 'fr',
      is_active: true, // Not stored in profiles table, assume active
      is_verified: authUser.user.email_confirmed_at ? true : false,
      created_at: authUser.user.created_at,
      email_confirmed_at: authUser.user.email_confirmed_at,
      last_sign_in_at: authUser.user.last_sign_in_at,
    };
  } catch (error) {
    logger.error('Error in getUserWithProfile:', error);
    return null;
  }
};

export const register = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { email, password, full_name, phone_number, country_code, language_preference }: CreateUserDTO = req.body;

  try {
    logger.info('Attempting to register user:', { email, full_name });
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name,
          phone_number,
          country_code: country_code || 'CD',
          language_preference: language_preference || 'fr',
        }
      }
    });

    logger.info('Supabase signUp response:', { hasData: !!data, hasUser: !!data?.user, hasSession: !!data?.session, error: error?.message });

    if (error) {
      logger.error('Error creating user:', error);
      if (error.message.includes('already registered')) {
        throw new ConflictError('User with this email already exists');
      }
      throw new Error('Failed to create user');
    }

    if (!data.user) {
      logger.error('No user data returned from signUp');
      throw new Error('Failed to create user');
    }

    // Create profile entry
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        user_id: data.user.id,
        full_name: full_name,
        country: country_code || 'CD',
        language: language_preference || 'fr',
      });

    if (profileError) {
      logger.error('Error creating profile:', profileError);
      // Don't throw here, profile creation failure shouldn't prevent registration
    }



    if (!data.session) {
      logger.info('User created but session is null (email confirmation may be required)', {
        userId: data.user.id,
        email: data.user.email
      });
      
      const user = await getUserWithProfile(data.user.id);
      
      res.status(201).json({
        success: true,
        data: {
          user: user || {
            id: data.user.id,
            email: data.user.email!,
            full_name: full_name,
            is_verified: false,
          },
          accessToken: null,
          refreshToken: null,
        },
        message: 'User registered successfully. Please check your email to confirm your account.',
      });
      return;
    }

    const user = await getUserWithProfile(data.user.id);
    if (!user) {
      logger.error('Failed to retrieve user data after registration', { userId: data.user.id });
      throw new Error('Failed to retrieve user data');
    }

    const { accessToken, refreshToken } = generateTokens(data.user.id, data.user.email!);

    const response: AuthResponse = {
      user,
      accessToken,
      refreshToken,
    };

    res.status(201).json({
      success: true,
      data: response,
      message: 'User registered successfully',
    });
  } catch (err: any) {
    if (err.message?.includes('fetch failed') || err.message?.includes('ENOTFOUND')) {
      logger.error('Supabase connection failed during registration:', err);
      throw new UnauthorizedError('Database connection error. Please try again later.');
    }
    throw err;
  }
});

export const login = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { email, password }: LoginDTO = req.body;

  if (!email || !password) {
    throw new UnauthorizedError('Email and password are required');
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      const errorMessage = (error.message || '').toLowerCase().trim();
      
      if (errorMessage.includes('invalid') && (errorMessage.includes('login') || errorMessage.includes('credentials') || errorMessage.includes('email') || errorMessage.includes('password'))) {
        logger.warn('Login failed: Invalid credentials', { email: email.replace(/(.{2})(.*)(@.*)/, '$1***$3') });
        throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
      }
      
      if (errorMessage.includes('email') && (errorMessage.includes('not') || errorMessage.includes('confirm'))) {
        logger.warn('Login failed: Email not confirmed', { email: email.replace(/(.{2})(.*)(@.*)/, '$1***$3') });
        throw new UnauthorizedError('Please confirm your email to log in', 'EMAIL_NOT_CONFIRMED');
      }
      
      if (errorMessage.includes('user') && (errorMessage.includes('not') || errorMessage.includes('found') || errorMessage.includes('no'))) {
        logger.warn('Login failed: User not found', { email: email.replace(/(.{2})(.*)(@.*)/, '$1***$3') });
        throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
      }
      
      if (errorMessage.includes('too many') || errorMessage.includes('rate limit') || errorMessage.includes('throttl')) {
        logger.warn('Login failed: Rate limit exceeded', { email: email.replace(/(.{2})(.*)(@.*)/, '$1***$3') });
        throw new UnauthorizedError('Too many login attempts. Please try again later', 'RATE_LIMIT_EXCEEDED');
      }
      
      if (errorMessage.includes('network') || errorMessage.includes('fetch') || errorMessage.includes('connection')) {
        logger.error('Login error: Network failure', { error: error.message });
        throw new Error('Connection error. Please check your internet connection');
      }
      
      logger.warn('Login failed: Unknown error', { error: error.message });
      throw new UnauthorizedError('Login failed. Please try again', 'LOGIN_FAILED');
    }

    if (!data.user) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const user = await getUserWithProfile(data.user.id);
    if (!user) {
      throw new UnauthorizedError('User not found', 'USER_NOT_FOUND');
    }

    if (!user.is_active) {
      throw new UnauthorizedError('Your account has been deactivated', 'ACCOUNT_DEACTIVATED');
    }

    const { accessToken, refreshToken } = generateTokens(data.user.id, data.user.email!);

    logger.info('Generated tokens for user:', { userId: data.user.id, email: data.user.email, hasAccessToken: !!accessToken, hasRefreshToken: !!refreshToken });

    const response: AuthResponse = {
      user,
      accessToken,
      refreshToken,
    };

    res.json({
      success: true,
      data: response,
      message: 'Login successful',
    });
  } catch (err: any) {
    if (err.message?.includes('fetch failed') || err.message?.includes('ENOTFOUND')) {
      logger.error('Supabase connection failed:', err);
      throw new UnauthorizedError('Database connection error. Please try again later', 'CONNECTION_ERROR');
    }
    throw err;
  }
});

export const refreshToken = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { refreshToken: token } = req.body;

  if (!token) {
    throw new UnauthorizedError('Refresh token is required');
  }

  try {
    const decoded = verifyRefreshToken(token);

    const user = await getUserWithProfile(decoded.userId);

    if (!user) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    if (!user.is_active) {
      throw new UnauthorizedError('Account is deactivated');
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user.id, user.email);

    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken: newRefreshToken,
      },
      message: 'Token refreshed successfully',
    });
  } catch (error) {
    throw new UnauthorizedError('Invalid refresh token');
  }
});

export const getProfile = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const user = await getUserWithProfile(userId);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  res.json({
    success: true,
    data: user,
    message: 'Profile retrieved successfully',
  });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const updates: UpdateUserDTO = req.body;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .update({
      full_name: updates.full_name,
      avatar_url: updates.avatar_url,
      phone_number: updates.phone_number,
      country_code: updates.country_code,
      language_preference: updates.language_preference,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    logger.error('Error updating profile:', error);
    throw new Error('Failed to update profile');
  }

  const user = await getUserWithProfile(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  res.json({
    success: true,
    data: user,
    message: 'Profile updated successfully',
  });
});

export const logout = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
});

export {
  getUserWithProfile,
};

export default {
  register,
  login,
  refreshToken,
  getProfile,
  updateProfile,
  logout,
};