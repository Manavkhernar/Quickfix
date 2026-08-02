import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
    AuthResponseDto,
    ChangePasswordDto,
    ForgotPasswordDto,
    LoginDto,
    RegisterDto,
    ResetPasswordDto
} from '../models/auth.model';

import { TokenService } from './token.service';
import { StorageService } from './storage.service';
import { AppConstants } from '../constants/app.constants';
import { ApiEndpoints } from '../constants/api-endpoints';

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    constructor(
        private readonly http: HttpClient,
        private tokenService: TokenService,
        private storageService: StorageService
    ) { }

    register(model: RegisterDto): Observable<ApiResponse<string>> {
        return this.http.post<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.AUTH.REGISTER}`,
            model
        );
    }

    login(model: LoginDto): Observable<ApiResponse<AuthResponseDto>> {
        return this.http
            .post<ApiResponse<AuthResponseDto>>(
                `${environment.apiUrl}${ApiEndpoints.AUTH.LOGIN}`,
                model
            )
            .pipe(
                tap((response) => {
                    if (response.success && response.data?.token) {
                        this.tokenService.saveToken(response.data.token);

                        this.storageService.setItem(
                            AppConstants.USER_KEY,
                            JSON.stringify(response.data)
                        );
                    }
                })
            );
    }

    forgotPassword(model: ForgotPasswordDto): Observable<ApiResponse<string>> {
        return this.http.post<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.AUTH.FORGOT_PASSWORD}`,
            model
        );
    }

    resetPassword(model: ResetPasswordDto): Observable<ApiResponse<string>> {
        return this.http.post<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.AUTH.RESET_PASSWORD}`,
            model
        );
    }

    changePassword(model: ChangePasswordDto): Observable<ApiResponse<string>> {
        return this.http.post<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.AUTH.CHANGE_PASSWORD}`,
            model
        );
    }

    logout(): void {
        this.tokenService.removeToken();
        this.storageService.removeItem(AppConstants.USER_KEY);
    }

    isLoggedIn(): boolean {
        return this.tokenService.isLoggedIn();
    }

    getCurrentUser(): AuthResponseDto | null {
        const user = this.storageService.getItem(AppConstants.USER_KEY);
        return user ? JSON.parse(user) as AuthResponseDto : null;
    }

    getUserId(): number | null {
        const payload = this.tokenService.getTokenPayload();
        const userId = payload?.nameid ?? payload?.UserId;
        return userId ? Number(userId) : null;
    }

    getFullName(): string | null {
        const payload = this.tokenService.getTokenPayload();

        return payload?.unique_name ??
            payload?.FullName ??
            this.getCurrentUser()?.fullName ??
            null;
    }

    getUserEmail(): string | null {
        const payload = this.tokenService.getTokenPayload();

        return payload?.email ??
            payload?.Email ??
            this.getCurrentUser()?.email ??
            null;
    }

    getUserRole(): string | null {
        return this.tokenService.getRole();
    }
}
