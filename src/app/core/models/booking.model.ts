import { PaginationParams } from './api-response.model';

export interface BookingListDto {
    bookingId: number;
    bookingNo?: string;
    customerName?: string | null;
    providerName: string;
    serviceName: string;
    bookingDate: string;
    amount?: number | null;
    status: string;
}

export interface BookingDetailsDto {
    bookingId: number;
    bookingNo?: string;
    customerName: string;
    providerName: string;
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

export interface BookingCreateDto {
    serviceId: number;
    providerId: number;
    bookingDate: string;
    address: string;
    notes?: string | null;
}

export interface BookingListQuery extends PaginationParams {
    status?: string | null;
}
