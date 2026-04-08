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
declare class MonetizationService {
    createMobileMoneyPayment(userId: string, paymentData: CreatePaymentDTO): Promise<MobileMoneyPayment>;
    private generateTransactionReference;
    private initiateProviderPayment;
    processPaymentCallback(transactionReference: string, externalReference: string, status: 'completed' | 'failed' | 'cancelled'): Promise<MobileMoneyPayment>;
    private activateSubscription;
    getUserPaymentHistory(userId: string, page?: number, limit?: number): Promise<{
        payments: MobileMoneyPayment[];
        total: number;
    }>;
    getPaymentByReference(transactionReference: string): Promise<MobileMoneyPayment>;
    calculateArtistEarnings(artistId: string, startDate: string, endDate: string): Promise<RevenueDistribution>;
    recordArtistEarnings(artistId: string, contentId: string, contentType: 'audio' | 'video', streamCount: number, earningsAmount: number, periodStart: string, periodEnd: string): Promise<ArtistEarning>;
    getArtistEarningsHistory(artistId: string, page?: number, limit?: number): Promise<{
        earnings: ArtistEarning[];
        total: number;
    }>;
    markEarningsAsPaid(earningIds: string[], paymentReference: string): Promise<void>;
    getPlatformRevenueStats(startDate?: string, endDate?: string): Promise<{
        total_revenue: number;
        total_subscriptions: number;
        total_payments: number;
        revenue_by_provider: Record<string, number>;
    }>;
    getSubscriptionPlans(): Promise<any[]>;
    createSubscription(userId: string, planId: string, paymentMethod: string): Promise<any>;
    getUserActiveSubscription(userId: string): Promise<any>;
}
export declare const monetizationService: MonetizationService;
export {};
//# sourceMappingURL=monetizationService.d.ts.map