export interface CustomerDashboardRecentBookingDto {
    bookingId: number;
    bookingNo?: string;
    serviceName: string;
    providerName: string;
    bookingDate: string;
    amount: number;
    status: string;
}

export interface CustomerDashboardDto {
    totalBookings: number;
    pendingBookings: number;
    activeBookings: number;
    completedBookings: number;
    rejectedBookings: number;
    totalPaidAmount: number;
    reviewsGiven: number;
    unreadNotifications: number;
    recentBookings: CustomerDashboardRecentBookingDto[];
}
