import { PagedResult, PaginationParams } from './api-response.model';

export interface ProviderEarningListDto {
    paymentId: number;
    bookingId: number;
    bookingNo: string;
    customerName: string;
    serviceName: string;
    amount: number;
    paymentMethod: string;
    paymentDate: string;
    paymentStatus: string;
}

export interface ProviderEarningsDto {
    totalEarnings: number;
    totalPaidJobs: number;
    currentMonthEarnings: number;
    averageEarningPerJob: number;
    earnings: PagedResult<ProviderEarningListDto>;
}

export type ProviderEarningsQuery = PaginationParams;
