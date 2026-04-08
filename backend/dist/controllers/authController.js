"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserWithProfile = exports.logout = exports.updateProfile = exports.getProfile = exports.refreshToken = exports.login = exports.register = void 0;
const database_1 = require("../config/database");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const logger_1 = require("../utils/logger");
const getUserWithProfile = async (userId) => {
    try {
        const { data: authUser, error: authError } = await database_1.supabase.auth.admin.getUserById(userId);
        if (authError || !authUser.user) {
            return null;
        }
        const { data: profile, error: profileError } = await database_1.supabase
            .from('profiles')
            .select('*')
            .eq('user_id', userId)
            .single();
        if (profileError && profileError.code !== 'PGRST116') {
            logger_1.logger.error('Error fetching profile:', profileError);
        }
        return {
            id: authUser.user.id,
            email: authUser.user.email,
            full_name: profile?.full_name || authUser.user.user_metadata?.full_name,
            avatar_url: profile?.avatar_url || authUser.user.user_metadata?.avatar_url,
            phone_number: authUser.user.user_metadata?.phone_number,
            country_code: profile?.country || authUser.user.user_metadata?.country_code || 'CD',
            language_preference: profile?.language || authUser.user.user_metadata?.language_preference || 'fr',
            is_active: true,
            is_verified: authUser.user.email_confirmed_at ? true : false,
            created_at: authUser.user.created_at,
            email_confirmed_at: authUser.user.email_confirmed_at,
            last_sign_in_at: authUser.user.last_sign_in_at,
        };
    }
    catch (error) {
        logger_1.logger.error('Error in getUserWithProfile:', error);
        return null;
    }
};
exports.getUserWithProfile = getUserWithProfile;
exports.register = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { email, password, full_name, phone_number, country_code, language_preference } = req.body;
    try {
        logger_1.logger.info('Attempting to register user:', { email, full_name });
        const { data, error } = await database_1.supabase.auth.signUp({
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
        logger_1.logger.info('Supabase signUp response:', { hasData: !!data, hasUser: !!data?.user, hasSession: !!data?.session, error: error?.message });
        if (error) {
            logger_1.logger.error('Error creating user:', error);
            if (error.message.includes('already registered')) {
                throw new errorHandler_1.ConflictError('User with this email already exists');
            }
            throw new Error('Failed to create user');
        }
        if (!data.user) {
            logger_1.logger.error('No user data returned from signUp');
            throw new Error('Failed to create user');
        }
        const { error: profileError } = await database_1.supabase
            .from('profiles')
            .insert({
            user_id: data.user.id,
            full_name: full_name,
            country: country_code || 'CD',
            language: language_preference || 'fr',
        });
        if (profileError) {
            logger_1.logger.error('Error creating profile:', profileError);
        }
        if (!data.session) {
            logger_1.logger.info('User created but session is null (email confirmation may be required)', {
                userId: data.user.id,
                email: data.user.email
            });
            const user = await getUserWithProfile(data.user.id);
            res.status(201).json({
                success: true,
                data: {
                    user: user || {
                        id: data.user.id,
                        email: data.user.email,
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
            logger_1.logger.error('Failed to retrieve user data after registration', { userId: data.user.id });
            throw new Error('Failed to retrieve user data');
        }
        const { accessToken, refreshToken } = (0, auth_1.generateTokens)(data.user.id, data.user.email);
        const response = {
            user,
            accessToken,
            refreshToken,
        };
        res.status(201).json({
            success: true,
            data: response,
            message: 'User registered successfully',
        });
    }
    catch (err) {
        if (err.message?.includes('fetch failed') || err.message?.includes('ENOTFOUND')) {
            logger_1.logger.error('Supabase connection failed during registration:', err);
            throw new errorHandler_1.UnauthorizedError('Database connection error. Please try again later.');
        }
        throw err;
    }
});
exports.login = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { email, password } = req.body;
    try {
        const { data, error } = await database_1.supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (error) {
            logger_1.logger.error('Login error:', error);
            throw new errorHandler_1.UnauthorizedError('Invalid email or password');
        }
        if (!data.user) {
            throw new errorHandler_1.UnauthorizedError('Invalid email or password');
        }
        const user = await getUserWithProfile(data.user.id);
        if (!user) {
            throw new errorHandler_1.UnauthorizedError('User not found');
        }
        if (!user.is_active) {
            throw new errorHandler_1.UnauthorizedError('Account is deactivated');
        }
        const { accessToken, refreshToken } = (0, auth_1.generateTokens)(data.user.id, data.user.email);
        logger_1.logger.info('Generated tokens for user:', { userId: data.user.id, email: data.user.email, hasAccessToken: !!accessToken, hasRefreshToken: !!refreshToken });
        const response = {
            user,
            accessToken,
            refreshToken,
        };
        res.json({
            success: true,
            data: response,
            message: 'Login successful',
        });
    }
    catch (err) {
        if (err.message?.includes('fetch failed') || err.message?.includes('ENOTFOUND')) {
            logger_1.logger.error('Supabase connection failed:', err);
            throw new errorHandler_1.UnauthorizedError('Database connection error. Please try again later.');
        }
        throw err;
    }
});
exports.refreshToken = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { refreshToken: token } = req.body;
    if (!token) {
        throw new errorHandler_1.UnauthorizedError('Refresh token is required');
    }
    try {
        const decoded = (0, auth_1.verifyRefreshToken)(token);
        const user = await getUserWithProfile(decoded.userId);
        if (!user) {
            throw new errorHandler_1.UnauthorizedError('Invalid refresh token');
        }
        if (!user.is_active) {
            throw new errorHandler_1.UnauthorizedError('Account is deactivated');
        }
        const { accessToken, refreshToken: newRefreshToken } = (0, auth_1.generateTokens)(user.id, user.email);
        res.json({
            success: true,
            data: {
                accessToken,
                refreshToken: newRefreshToken,
            },
            message: 'Token refreshed successfully',
        });
    }
    catch (error) {
        throw new errorHandler_1.UnauthorizedError('Invalid refresh token');
    }
});
exports.getProfile = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const user = await getUserWithProfile(userId);
    if (!user) {
        throw new errorHandler_1.NotFoundError('User not found');
    }
    res.json({
        success: true,
        data: user,
        message: 'Profile retrieved successfully',
    });
});
exports.updateProfile = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const updates = req.body;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const { data: profile, error } = await database_1.supabase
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
        logger_1.logger.error('Error updating profile:', error);
        throw new Error('Failed to update profile');
    }
    const user = await getUserWithProfile(userId);
    if (!user) {
        throw new errorHandler_1.NotFoundError('User not found');
    }
    res.json({
        success: true,
        data: user,
        message: 'Profile updated successfully',
    });
});
exports.logout = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    res.json({
        success: true,
        message: 'Logged out successfully',
    });
});
exports.default = {
    register: exports.register,
    login: exports.login,
    refreshToken: exports.refreshToken,
    getProfile: exports.getProfile,
    updateProfile: exports.updateProfile,
    logout: exports.logout,
};
//# sourceMappingURL=authController.js.map