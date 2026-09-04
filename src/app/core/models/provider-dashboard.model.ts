export interface ProviderDashboardRecentBookingDto {
    bookingId: number;
    bookingNo?: string;
    customerName: string;
    serviceName: string;
    bookingDate: string;
    amount: number;
    status: string;
}

export interface ProviderDashboardDto {
    totalBookings: number;
    pendingBookings: number;
    acceptedBookings: number;
    inProgressBookings: number;
    completedBookings: number;
    rejectedBookings: number;
    totalEarnings: number;
    averageRating: number;
    recentBookings: ProviderDashboardRecentBookingDto[];
}
