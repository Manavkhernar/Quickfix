import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { finalize, Observable, of, shareReplay, Subject, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { SKIP_ERROR_TOAST, SKIP_LOADER } from '../constants/http-context.tokens';
import { ApiResponse } from '../models/api-response.model';
import { ProviderProfileDto, ProviderProfileUpdateDto } from '../models/provider-profile.model';

interface ProfileRequestOptions {
    skipLoader?: boolean;
    forceRefresh?: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class ProviderProfileService {

    private readonly profileUpdatedSubject = new Subject<ProviderProfileDto>();
    private latestProfile: ProviderProfileDto | null = null;
    private profileRequest$?: Observable<ApiResponse<ProviderProfileDto>>;

    readonly profileUpdated$ = this.profileUpdatedSubject.asObservable();

    constructor(
        private readonly http: HttpClient
    ) { }

    getProfile(options: ProfileRequestOptions = {}): Observable<ApiResponse<ProviderProfileDto>> {
        if (this.latestProfile && !options.forceRefresh) {
            return of({
                success: true,
                message: 'Provider profile fetched successfully',
                data: this.latestProfile
            });
        }

        if (this.profileRequest$ && !options.forceRefresh) {
            return this.profileRequest$;
        }

        const context = options.skipLoader
            ? new HttpContext().set(SKIP_LOADER, true).set(SKIP_ERROR_TOAST, true)
            : undefined;

        this.profileRequest$ = this.http.get<ApiResponse<ProviderProfileDto>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDER_PROFILE.BASE}`,
            { context }
        ).pipe(
            tap((response) => {
                if (response.success && response.data) {
                    this.latestProfile = response.data;
                }
            }),
            finalize(() => {
                this.profileRequest$ = undefined;
            }),
            shareReplay(1)
        );

        return this.profileRequest$;
    }

    updateProfile(model: ProviderProfileUpdateDto): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDER_PROFILE.BASE}`,
            model
        ).pipe(
            tap((response) => {
                if (response.success) {
                    this.latestProfile = null;
                }
            })
        );
    }

    notifyProfileUpdated(profile: ProviderProfileDto): void {
        this.latestProfile = profile;
        this.profileUpdatedSubject.next(profile);
    }
}
