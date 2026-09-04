export interface RegisterDto {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
    roleName: string;
    address: string;
    pincode?: number | null;
    area?: string | null;
    city?: string | null;
    state?: string | null;
    country?: string | null;
    experience?: number | null;
    serviceId?: number | null;
    serviceType?: string | null;
    description?: string | null;
    amount?: number | null;
    customServiceName?: string | null;
    profileImage?: string | null;
}
export interface LoginDto {
    email: string;
    password: string;
}

export interface ForgotPasswordDto {
    email: string;
}

export interface ResetPasswordDto {
    email: string;
    token: string;
    newPassword: string;
    confirmPassword: string;
}

export interface ChangePasswordDto {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

export interface AuthResponseDto {
    userId: number;
    fullName: string;
    email: string;
    role: string;
    token: string;
    tokenExpiry?: string;
}
