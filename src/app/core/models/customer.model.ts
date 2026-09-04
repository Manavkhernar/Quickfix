import { PaginationParams } from './api-response.model';

export interface CustomerDto {
    userId: number;
    fullName: string;
    email: string;
    phone: string;
    address?: string | null;
    pincode?: number | null;
    area?: string | null;
    city?: string | null;
    state?: string | null;
    country?: string | null;
    profileImage?: string | null;
    createdDate?: string | null;
    isVerified: boolean;
    isActive: boolean;
}

export interface CustomerListQuery extends PaginationParams {
    isActive?: boolean | null;
}
