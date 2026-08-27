import { PaginationParams } from './api-response.model';

export interface BookingListDto {
    bookingId: number;
    customerName?: string | null;
    providerName: string;
    serviceName: string;
    bookingDate: string;
    amount?: number | null;
    status: string;
}

export interface BookingDetailsDto {
    bookingId: number;
    customerName: string;
    providerName: string;
    serviceName: string;
    bookingDate: string;
    address: string;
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
