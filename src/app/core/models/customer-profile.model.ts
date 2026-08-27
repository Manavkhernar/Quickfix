export interface CustomerProfileDto {
    fullName: string;
    email: string;
    phone: string;
    address?: string | null;
    profileImage?: string | null;
    createdDate: string;
    isVerified: boolean;
    isActive: boolean;
}

export interface CustomerProfileUpdateDto {
    fullName: string;
    phone: string;
    address?: string | null;
    profileImage?: string | null;
}
