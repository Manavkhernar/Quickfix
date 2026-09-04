import { PaginationParams } from './api-response.model';

export interface ProviderBookingListDto {
    bookingId: number;
    bookingNo?: string;
    customerName: string;
    customerPhone?: string | null;
    serviceName: string;
    bookingDate: string;
    address?: string | null;
    amount?: number | null;
    status: string;
}

export interface ProviderBookingDetailsDto {
    bookingId: number;
    bookingNo?: string;
    customerName: string;
    customerPhone: string;
    serviceName: string;
    bookingDate: string;
    address: string;
    pincode?: number | null;
    area?: string | null;
    city?: string | null;
    state?: string | null;
    country?: string | null;
    notes?: string | null;
    amount?: number | null;
    status: string;
    rejectionReason?: string | null;
}

export interface ProviderBookingListQuery extends PaginationParams {
    status?: string | null;
}

export interface RejectBookingRequest {
    reason: string;
}
