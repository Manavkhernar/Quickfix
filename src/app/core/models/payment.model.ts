import { PaginationParams } from './api-response.model';

export interface PaymentListDto {
    paymentId: number;
    bookingId: number;
    bookingNo: string;
    customerName: string;
    providerName: string;
    serviceName: string;
    amount: number;
    paymentMethod: string;
    paymentStatus: string;
    paymentDate: string;
}

export interface PaymentDetailsDto {
    paymentId: number;
    bookingId: number;
    customerId?: number;
    providerId?: number;
    customerName: string;
    providerName: string;
    serviceName: string;
    amount: number;
    paymentMethod: string;
    paymentStatus: string;
    transactionId?: string | null;
    paymentDate: string;
}

export interface PaymentCreateDto {
    bookingId: number;
    paymentMethod: string;
    transectionId: string;
}

export interface PaymentListQuery extends PaginationParams {
    status?: string | null;
}
