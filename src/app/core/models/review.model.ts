import { PaginationParams } from './api-response.model';

export interface ReviewListDto {
    reviewId: number;
    bookingId: number;
    customerName: string;
    providerName: string;
    serviceName: string;
    rating: number;
    comment?: string | null;
    reviewDate: string;
}

export interface ReviewDetailsDto {
    reviewId: number;
    customerName: string;
    providerName: string;
    serviceName: string;
    rating: number;
    comment?: string | null;
    reviewDate: string;
}

export interface ReviewListQuery extends PaginationParams {
    rating?: number | null;
}
