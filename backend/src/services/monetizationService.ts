import { supabase } from '../config/database';
import { logger } from '../utils/logger';
import { NotFoundError } from '../middleware/errorHandler';

export interface MobileMoneyPayment {
  id: string;
  user_id: string;
  subscription_id?: string;
  amount: number;
  currency: string;
  provider: 'mtn' | 'airtel' | 'mpesa';
  phone_number: string;
  transaction_reference?: string;
  external_reference?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface ArtistEarning {
  id: string;
  artist_id: string;
  content_id: string;
  content_type: 'audio' | 'video';
  stream_count: number;
  earnings_amount: number;
  currency: string;
  period_start: string;
  period_end: string;
  is_paid: boolean;
  paid_at?: string;
  payment_reference?: string;
  created_at: string;
  updated_at: string;
}

export interface CreatePaymentDTO {
  amount: number;
  currency?: string;
  provider: 'mtn' | 'airtel' | 'mpesa';
  phone_number: string;
  subscription_id?: string;
  metadata?: Record<string, any>;
}

export interface RevenueDistribution {
  artist_id: string;
  artist_name: string;
  total_streams: number;
  total_earnings: number;
  content_breakdown: {
    content_id: string;
    content_type: 'audio' | 'video';
    title: string;
    stream_count: number;
    earnings: number;
  }[];
}

class MonetizationService {
  // Create mobile money payment
  async createMobileMoneyPayment(userId: string, paymentData: CreatePaymentDTO): Promise<MobileMoneyPayment> {
    const transactionReference = this.generateTransactionReference();

    const { data, error } = await supabase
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
      logger.error('Error creating mobile money payment:', error);
      throw new Error('Failed to create payment');
    }

    // Initiate payment with provider (simulated)
    await this.initiateProviderPayment(data);

    return data;
  }

  // Generate transaction reference
  private generateTransactionReference(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `SANAA-${timestamp}-${random}`.toUpperCase();
  }

  // Initiate payment with mobile money provider
  private async initiateProviderPayment(payment: MobileMoneyPayment): Promise<void> {
    // This would integrate with actual mobile money APIs
    // For now, we'll simulate the payment initiation
    
    logger.info(`Initiating ${payment.provider} payment for ${payment.amount} ${payment.currency}`, {
      transaction_reference: payment.transaction_reference,
      phone_number: payment.phone_number,
    });

    // Update status to processing
    await supabase
      .from('mobile_money_payments')
      .update({
        status: 'processing',
        updated_at: new Date().toISOString(),
      })
      .eq('id', payment.id);

    // In production, you would:
    // 1. Call MTN MoMo API / Airtel Money API / M-Pesa API
    // 2. Handle the response
    // 3. Set up webhook for payment confirmation
  }

  // Process payment callback (webhook)
  async processPaymentCallback(
    transactionReference: string,
    externalReference: string,
    status: 'completed' | 'failed' | 'cancelled'
  ): Promise<MobileMoneyPayment> {
    const { data: payment, error } = await supabase
      .from('mobile_money_payments')
      .select('*')
      .eq('transaction_reference', transactionReference)
      .single();

    if (error || !payment) {
      throw new NotFoundError('Payment not found');
    }

    const { data: updatedPayment, error: updateError } = await supabase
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
      logger.error('Error updating payment status:', updateError);
      throw new Error('Failed to update payment status');
    }

    // If payment completed, activate subscription
    if (status === 'completed' && payment.subscription_id) {
      await this.activateSubscription(payment.subscription_id);
    }

    return updatedPayment;
  }

  // Activate subscription after payment
  private async activateSubscription(subscriptionId: string): Promise<void> {
    const { error } = await supabase
      .from('user_subscriptions')
      .update({
        status: 'active',
        updated_at: new Date().toISOString(),
      })
      .eq('id', subscriptionId);

    if (error) {
      logger.error('Error activating subscription:', error);
    }
  }

  // Get user's payment history
  async getUserPaymentHistory(userId: string, page: number = 1, limit: number = 20): Promise<{ payments: MobileMoneyPayment[]; total: number }> {
    const { data, error, count } = await supabase
      .from('mobile_money_payments')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    if (error) {
      logger.error('Error fetching payment history:', error);
      throw new Error('Failed to fetch payment history');
    }

    return {
      payments: data || [],
      total: count || 0,
    };
  }

  // Get payment by transaction reference
  async getPaymentByReference(transactionReference: string): Promise<MobileMoneyPayment> {
    const { data, error } = await supabase
      .from('mobile_money_payments')
      .select('*')
      .eq('transaction_reference', transactionReference)
      .single();

    if (error || !data) {
      throw new NotFoundError('Payment not found');
    }

    return data;
  }

  // Calculate artist earnings for a period
  async calculateArtistEarnings(artistId: string, startDate: string, endDate: string): Promise<RevenueDistribution> {
    // Get artist info
    const { data: artist, error: artistError } = await supabase
      .from('artists')
      .select('stage_name')
      .eq('id', artistId)
      .single();

    if (artistError || !artist) {
      throw new NotFoundError('Artist not found');
    }

    // Calculate earnings using database function
    const { data: earnings, error: earningsError } = await supabase
      .rpc('calculate_artist_earnings', {
        p_artist_id: artistId,
        p_start_date: startDate,
        p_end_date: endDate,
      });

    if (earningsError) {
      logger.error('Error calculating earnings:', earningsError);
      throw new Error('Failed to calculate earnings');
    }

    const contentBreakdown = (earnings || []).map((e: any) => ({
      content_id: e.content_id,
      content_type: e.content_type,
      title: '', // Would need to fetch from audio_content or videos
      stream_count: e.stream_count,
      earnings: e.earnings,
    }));

    const totalStreams = contentBreakdown.reduce((sum: number, c: any) => sum + c.stream_count, 0);
    const totalEarnings = contentBreakdown.reduce((sum: number, c: any) => sum + c.earnings, 0);

    return {
      artist_id: artistId,
      artist_name: artist.stage_name,
      total_streams: totalStreams,
      total_earnings: totalEarnings,
      content_breakdown: contentBreakdown,
    };
  }

  // Record artist earnings
  async recordArtistEarnings(
    artistId: string,
    contentId: string,
    contentType: 'audio' | 'video',
    streamCount: number,
    earningsAmount: number,
    periodStart: string,
    periodEnd: string
  ): Promise<ArtistEarning> {
    const { data, error } = await supabase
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
      logger.error('Error recording artist earnings:', error);
      throw new Error('Failed to record artist earnings');
    }

    // Update artist total earnings
    await supabase
      .from('artists')
      .update({
        total_earnings: supabase.rpc('increment', { amount: earningsAmount }),
        updated_at: new Date().toISOString(),
      })
      .eq('id', artistId);

    return data;
  }

  // Get artist earnings history
  async getArtistEarningsHistory(artistId: string, page: number = 1, limit: number = 20): Promise<{ earnings: ArtistEarning[]; total: number }> {
    const { data, error, count } = await supabase
      .from('artist_earnings')
      .select('*', { count: 'exact' })
      .eq('artist_id', artistId)
      .order('period_start', { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    if (error) {
      logger.error('Error fetching artist earnings history:', error);
      throw new Error('Failed to fetch earnings history');
    }

    return {
      earnings: data || [],
      total: count || 0,
    };
  }

  // Mark earnings as paid
  async markEarningsAsPaid(earningIds: string[], paymentReference: string): Promise<void> {
    const { error } = await supabase
      .from('artist_earnings')
      .update({
        is_paid: true,
        paid_at: new Date().toISOString(),
        payment_reference: paymentReference,
        updated_at: new Date().toISOString(),
      })
      .in('id', earningIds);

    if (error) {
      logger.error('Error marking earnings as paid:', error);
      throw new Error('Failed to mark earnings as paid');
    }
  }

  // Get platform revenue stats
  async getPlatformRevenueStats(startDate?: string, endDate?: string): Promise<{
    total_revenue: number;
    total_subscriptions: number;
    total_payments: number;
    revenue_by_provider: Record<string, number>;
  }> {
    let query = supabase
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
      logger.error('Error fetching platform revenue stats:', error);
      throw new Error('Failed to fetch revenue stats');
    }

    const payments = data || [];
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
    const revenueByProvider: Record<string, number> = {};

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

  // Get subscription plans
  async getSubscriptionPlans(): Promise<any[]> {
    const { data, error } = await supabase
      .from('subscription_plans')
      .select('*')
      .eq('is_active', true)
      .order('price', { ascending: true });

    if (error) {
      logger.error('Error fetching subscription plans:', error);
      throw new Error('Failed to fetch subscription plans');
    }

    return data || [];
  }

  // Create subscription
  async createSubscription(userId: string, planId: string, paymentMethod: string): Promise<any> {
    // Get plan details
    const { data: plan, error: planError } = await supabase
      .from('subscription_plans')
      .select('*')
      .eq('id', planId)
      .single();

    if (planError || !plan) {
      throw new NotFoundError('Subscription plan not found');
    }

    // Calculate dates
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

    const { data: subscription, error: subscriptionError } = await supabase
      .from('user_subscriptions')
      .insert({
        user_id: userId,
        plan_id: planId,
        status: 'pending', // Will be activated after payment
        starts_at: startsAt.toISOString(),
        ends_at: endsAt.toISOString(),
        payment_method: paymentMethod,
      })
      .select()
      .single();

    if (subscriptionError) {
      logger.error('Error creating subscription:', subscriptionError);
      throw new Error('Failed to create subscription');
    }

    return subscription;
  }

  // Get user's active subscription
  async getUserActiveSubscription(userId: string): Promise<any> {
    const { data, error } = await supabase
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

export const monetizationService = new MonetizationService();
