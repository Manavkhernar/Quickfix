export interface ProviderProfileDto {
    fullName: string;
    email: string;
    phone: string;
    address?: string | null;
    pincode?: number | null;
    area?: string | null;
    city?: string | null;
    state?: string | null;
    country?: string | null;
    experience?: number | null;
    serviceType?: string | null;
    serviceName?: string | null;
    description?: string | null;
    amount: number;
    profileImage?: string | null;
    serviceId?: number | null;
    isVerified: boolean;
    isActive: boolean;
    createdDate: string;
}

export interface ProviderProfileUpdateDto {
    fullName: string;
    phone: string;
    address?: string | null;
    pincode?: number | null;
    area?: string | null;
    city?: string | null;
    state?: string | null;
    country?: string | null;
    experience?: number | null;
    description?: string | null;
    profileImage?: string | null;
}
