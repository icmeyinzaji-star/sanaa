"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.monetizationService = void 0;
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
const errorHandler_1 = require("../middleware/errorHandler");
class MonetizationService {
    async createMobileMoneyPayment(userId, paymentData) {
        const transactionReference = this.generateTransactionReference();
        const { data, error } = await database_1.supabase
            .from('mobile_money_payments')
            .insert({
            user_id: userId,
            amount: paymentData.amount,
            currency: paymentData.currency || 'CDF',
            provider: paymentData.provider,
            phone_number: paymentData.phone_number,
            subscription_id: paymentData.subscription_id,
            transaction_reference: transactionReference,
            metadata: paymentData.metadata,
        })
            .select()
            .single();
        if (error) {
            logger_1.logger.error('Error creating mobile money payment:', error);
            throw new Error('Failed to create payment');
        }
        await this.initiateProviderPayment(data);
        return data;
    }
    generateTransactionReference() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 8);
        return `SANAA-${timestamp}-${random}`.toUpperCase();
    }
    async initiateProviderPayment(payment) {
        logger_1.logger.info(`Initiating ${payment.provider} payment for ${payment.amount} ${payment.currency}`, {
            transaction_reference: payment.transaction_reference,
            phone_number: payment.phone_number,
        });
        await database_1.supabase
            .from('mobile_money_payments')
            .update({
            status: 'processing',
            updated_at: new Date().toISOString(),
        })
            .eq('id', payment.id);
    }
    async processPaymentCallback(transactionReference, externalReference, status) {
        const { data: payment, error } = await database_1.supabase
            .from('mobile_money_payments')
            .select('*')
            .eq('transaction_reference', transactionReference)
            .single();
        if (error || !payment) {
            throw new errorHandler_1.NotFoundError('Payment not found');
        }
        const { data: updatedPayment, error: updateError } = await database_1.supabase
            .from('mobile_money_payments')
            .update({
            status,
            external_reference: externalReference,
            updated_at: new Date().toISOString(),
        })
            .eq('id', payment.id)
            .select()
            .single();
        if (updateError) {
            logger_1.logger.error('Error updating payment status:', updateError);
            throw new Error('Failed to update payment status');
        }
        if (status === 'completed' && payment.subscription_id) {
            await this.activateSubscription(payment.subscription_id);
        }
        return updatedPayment;
    }
    async activateSubscription(subscriptionId) {
        const { error } = await database_1.supabase
            .from('user_subscriptions')
            .update({
            status: 'active',
            updated_at: new Date().toISOString(),
        })
            .eq('id', subscriptionId);
        if (error) {
            logger_1.logger.error('Error activating subscription:', error);
        }
    }
    async getUserPaymentHistory(userId, page = 1, limit = 20) {
        const { data, error, count } = await database_1.supabase
            .from('mobile_money_payments')
            .select('*', { count: 'exact' })
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .range((page - 1) * limit, page * limit - 1);
        if (error) {
            logger_1.logger.error('Error fetching payment history:', error);
            throw new Error('Failed to fetch payment history');
        }
        return {
            payments: data || [],
            total: count || 0,
        };
    }
    async getPaymentByReference(transactionReference) {
        const { data, error } = await database_1.supabase
            .from('mobile_money_payments')
            .select('*')
            .eq('transaction_reference', transactionReference)
            .single();
        if (error || !data) {
            throw new errorHandler_1.NotFoundError('Payment not found');
        }
        return data;
    }
    async calculateArtistEarnings(artistId, startDate, endDate) {
        const { data: artist, error: artistError } = await database_1.supabase
            .from('artists')
            .select('stage_name')
            .eq('id', artistId)
            .single();
        if (artistError || !artist) {
            throw new errorHandler_1.NotFoundError('Artist not found');
        }
        const { data: earnings, error: earningsError } = await database_1.supabase
            .rpc('calculate_artist_earnings', {
            p_artist_id: artistId,
            p_start_date: startDate,
            p_end_date: endDate,
        });
        if (earningsError) {
            logger_1.logger.error('Error calculating earnings:', earningsError);
            throw new Error('Failed to calculate earnings');
        }
        const contentBreakdown = (earnings || []).map((e) => ({
            content_id: e.content_id,
            content_type: e.content_type,
            title: '',
            stream_count: e.stream_count,
            earnings: e.earnings,
        }));
        const totalStreams = contentBreakdown.reduce((sum, c) => sum + c.stream_count, 0);
        const totalEarnings = contentBreakdown.reduce((sum, c) => sum + c.earnings, 0);
        return {
            artist_id: artistId,
            artist_name: artist.stage_name,
            total_streams: totalStreams,
            total_earnings: totalEarnings,
            content_breakdown: contentBreakdown,
        };
    }
    async recordArtistEarnings(artistId, contentId, contentType, streamCount, earningsAmount, periodStart, periodEnd) {
        const { data, error } = await database_1.supabase
            .from('artist_earnings')
            .insert({
            artist_id: artistId,
            content_id: contentId,
            content_type: contentType,
            stream_count: streamCount,
            earnings_amount: earningsAmount,
            period_start: periodStart,
            period_end: periodEnd,
        })
            .select()
            .single();
        if (error) {
            logger_1.logger.error('Error recording artist earnings:', error);
            throw new Error('Failed to record artist earnings');
        }
        await database_1.supabase
            .from('artists')
            .update({
            total_earnings: database_1.supabase.rpc('increment', { amount: earningsAmount }),
            updated_at: new Date().toISOString(),
        })
            .eq('id', artistId);
        return data;
    }
    async getArtistEarningsHistory(artistId, page = 1, limit = 20) {
        const { data, error, count } = await database_1.supabase
            .from('artist_earnings')
            .select('*', { count: 'exact' })
            .eq('artist_id', artistId)
            .order('period_start', { ascending: false })
            .range((page - 1) * limit, page * limit - 1);
        if (error) {
            logger_1.logger.error('Error fetching artist earnings history:', error);
            throw new Error('Failed to fetch earnings history');
        }
        return {
            earnings: data || [],
            total: count || 0,
        };
    }
    async markEarningsAsPaid(earningIds, paymentReference) {
        const { error } = await database_1.supabase
            .from('artist_earnings')
            .update({
            is_paid: true,
            paid_at: new Date().toISOString(),
            payment_reference: paymentReference,
            updated_at: new Date().toISOString(),
        })
            .in('id', earningIds);
        if (error) {
            logger_1.logger.error('Error marking earnings as paid:', error);
            throw new Error('Failed to mark earnings as paid');
        }
    }
    async getPlatformRevenueStats(startDate, endDate) {
        let query = database_1.supabase
            .from('mobile_money_payments')
            .select('*')
            .eq('status', 'completed');
        if (startDate) {
            query = query.gte('created_at', startDate);
        }
        if (endDate) {
            query = query.lte('created_at', endDate);
        }
        const { data, error } = await query;
        if (error) {
            logger_1.logger.error('Error fetching platform revenue stats:', error);
            throw new Error('Failed to fetch revenue stats');
        }
        const payments = data || [];
        const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
        const revenueByProvider = {};
        payments.forEach(p => {
            revenueByProvider[p.provider] = (revenueByProvider[p.provider] || 0) + p.amount;
        });
        return {
            total_revenue: totalRevenue,
            total_subscriptions: payments.filter(p => p.subscription_id).length,
            total_payments: payments.length,
            revenue_by_provider: revenueByProvider,
        };
    }
    async getSubscriptionPlans() {
        const { data, error } = await database_1.supabase
            .from('subscription_plans')
            .select('*')
            .eq('is_active', true)
            .order('price', { ascending: true });
        if (error) {
            logger_1.logger.error('Error fetching subscription plans:', error);
            throw new Error('Failed to fetch subscription plans');
        }
        return data || [];
    }
    async createSubscription(userId, planId, paymentMethod) {
        const { data: plan, error: planError } = await database_1.supabase
            .from('subscription_plans')
            .select('*')
            .eq('id', planId)
            .single();
        if (planError || !plan) {
            throw new errorHandler_1.NotFoundError('Subscription plan not found');
        }
        const startsAt = new Date();
        const endsAt = new Date();
        switch (plan.billing_cycle) {
            case 'monthly':
                endsAt.setMonth(endsAt.getMonth() + 1);
                break;
            case 'quarterly':
                endsAt.setMonth(endsAt.getMonth() + 3);
                break;
            case 'yearly':
                endsAt.setFullYear(endsAt.getFullYear() + 1);
                break;
        }
        const { data: subscription, error: subscriptionError } = await database_1.supabase
            .from('user_subscriptions')
            .insert({
            user_id: userId,
            plan_id: planId,
            status: 'pending',
            starts_at: startsAt.toISOString(),
            ends_at: endsAt.toISOString(),
            payment_method: paymentMethod,
        })
            .select()
            .single();
        if (subscriptionError) {
            logger_1.logger.error('Error creating subscription:', subscriptionError);
            throw new Error('Failed to create subscription');
        }
        return subscription;
    }
    async getUserActiveSubscription(userId) {
        const { data, error } = await database_1.supabase
            .from('active_subscriptions')
            .select('*')
            .eq('user_id', userId)
            .single();
        if (error) {
            return null;
        }
        return data;
    }
}
exports.monetizationService = new MonetizationService();
//# sourceMappingURL=monetizationService.js.map