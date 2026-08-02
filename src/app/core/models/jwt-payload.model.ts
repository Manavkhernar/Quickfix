export interface JwtPayload {
    [claim: string]: string | number | undefined;

    nameid?: string;
    unique_name?: string;
    email?: string;
    role?: string;

    UserId?: string;
    FullName?: string;
    Email?: string;
    Role?: string;

    exp?: number;
}
