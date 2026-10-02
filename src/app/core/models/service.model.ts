export interface ServiceListDto {
    serviceId: number;
    serviceName: string;
    category: string;
    basePrice: number;
    description?: string | null;
    isActive: boolean;
    verifiedProviderCount?: number;
    hasVerifiedProvider?: boolean;
}

export interface ServiceDto {
    serviceId: number;
    serviceName: string;
    category: string;
    basePrice: number;
    description?: string | null;
    isActive: boolean;
}

export interface ServiceListQuery {
    pageNumber: number;
    pageSize: number;
    search?: string;
    sortBy?: string;
    isDescending?: boolean;
    isActive?: boolean | null;
}
