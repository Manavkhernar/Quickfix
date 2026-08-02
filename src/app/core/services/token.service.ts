import { Injectable } from '@angular/core';
import { AppConstants } from '../constants/app.constants';
import { StorageService } from './storage.service';
import { JwtPayload } from '../models/jwt-payload.model';

@Injectable({
    providedIn: 'root'
})
export class TokenService {

    constructor(private storageService: StorageService) { }

    saveToken(token: string): void {
        this.storageService.setItem(AppConstants.TOKEN_KEY, token);
    }

    getToken(): string | null {
        return this.storageService.getItem(AppConstants.TOKEN_KEY);
    }

    removeToken(): void {
        this.storageService.removeItem(AppConstants.TOKEN_KEY);
    }


    isLoggedIn(): boolean {
        const token = this.getToken();

        if (!token) {
            return false;
        }

        return !this.isTokenExpired(token);
    }

    isTokenExpired(token?: string): boolean {
        const jwtToken = token ?? this.getToken();

        if (!jwtToken) {
            return true;
        }

        try {
            const payload = this.decodeToken(jwtToken);

            if (!payload?.exp) {
                return true;
            }

            return Date.now() >= payload.exp * 1000;
        } catch {
            return true;
        }
    }

    getTokenPayload(): JwtPayload | null {
        const token = this.getToken();

        if (!token) {
            return null;
        }

        return this.decodeToken(token);
    }
    getUserId(): string | null {
        return this.getTokenPayload()?.UserId ?? null;
    }

    getFullName(): string | null {
        return this.getTokenPayload()?.FullName ?? null;
    }

    getEmail(): string | null {
        return this.getTokenPayload()?.email ?? null;
    }

    getRole(): string | null {
        const payload = this.getTokenPayload();
        const user = this.storageService.getItem(AppConstants.USER_KEY);
        const currentUser = user ? JSON.parse(user) as { role?: string; Role?: string } : null;

        return this.getClaimValue(payload, 'role') ??
            currentUser?.role ??
            currentUser?.Role ??
            null;
    }

    private getClaimValue(payload: JwtPayload | null, claimName: string): string | null {
        if (!payload) {
            return null;
        }

        const claim = Object.entries(payload).find(([key]) =>
            key.toLowerCase() === claimName.toLowerCase() ||
            key.toLowerCase().endsWith(`/${claimName.toLowerCase()}`)
        );

        return typeof claim?.[1] === 'string' ? claim[1] : null;
    }

    private decodeToken(token: string): JwtPayload | null {
        try {
            const payloadPart = token.split('.')[1];

            if (!payloadPart) {
                return null;
            }

            const decodedPayload = atob(payloadPart);
            return JSON.parse(decodedPayload) as JwtPayload;
        } catch {
            return null;
        }
    }
}
