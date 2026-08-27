import { PaginationParams } from './api-response.model';

export interface ProviderListDto {
    userId: number;
    profileImage?: string | null;
    fullName: string;
    email: string;
    phone: string;
    serviceType?: string | null;
    serviceName?: string | null;
    experience?: number | null;
    amount?: number | null;
    createdDate?: string | null;
    isVerified: boolean;
}

export interface ProviderDto extends ProviderListDto {
    profileImage?: string | null;
    address?: string | null;
    serviceName?: string | null;
    experience?: number | null;
    description?: string | null;
    createdDate?: string | null;
}

export interface CustomerProviderListDto {
    userId: number;
    fullName: string;
    profileImage?: string | null;
    experience?: number | null;
    description?: string | null;
    amount: number;
    serviceId?: number | null;
    serviceName?: string | null;
    serviceType?: string | null;
}

export type ProviderListQuery = PaginationParams;
