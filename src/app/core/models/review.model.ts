import { PagedResult, PaginationParams } from './api-response.model';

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

export interface ReviewCreateDto {
    bookingId: number;
    rating: number;
    comment?: string | null;
}

export interface ReviewListQuery extends PaginationParams {
    rating?: number | null;
}

export interface ProviderReviewsReceivedDto {
    totalReviews: number;
    averageRating: number;
    fiveStarCount: number;
    fourStarCount: number;
    threeStarCount: number;
    twoStarCount: number;
    oneStarCount: number;
    reviews: PagedResult<ReviewListDto>;
}
