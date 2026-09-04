import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { finalize, Observable, of, shareReplay, Subject, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { SKIP_ERROR_TOAST, SKIP_LOADER } from '../constants/http-context.tokens';
import { ApiResponse } from '../models/api-response.model';
import { CustomerProfileDto, CustomerProfileUpdateDto } from '../models/customer-profile.model';

interface ProfileRequestOptions {
    skipLoader?: boolean;
    forceRefresh?: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class CustomerProfileService {

    private readonly profileUpdatedSubject = new Subject<CustomerProfileDto>();
    private latestProfile: CustomerProfileDto | null = null;
    private profileRequest$?: Observable<ApiResponse<CustomerProfileDto>>;

    readonly profileUpdated$ = this.profileUpdatedSubject.asObservable();

    constructor(
        private readonly http: HttpClient
    ) { }

    getProfile(options: ProfileRequestOptions = {}): Observable<ApiResponse<CustomerProfileDto>> {
        if (this.latestProfile && !options.forceRefresh) {
            return of({
                success: true,
                message: 'Customer profile fetched successfully',
                data: this.latestProfile
            });
        }

        if (this.profileRequest$ && !options.forceRefresh) {
            return this.profileRequest$;
        }

        const context = options.skipLoader
            ? new HttpContext().set(SKIP_LOADER, true).set(SKIP_ERROR_TOAST, true)
            : undefined;

        this.profileRequest$ = this.http.get<ApiResponse<CustomerProfileDto>>(
            `${environment.apiUrl}${ApiEndpoints.CUSTOMER_PROFILE.BASE}`,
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

    updateProfile(model: CustomerProfileUpdateDto): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.CUSTOMER_PROFILE.BASE}`,
            model
        ).pipe(
            tap((response) => {
                if (response.success) {
                    this.latestProfile = null;
                }
            })
        );
    }

    notifyProfileUpdated(profile: CustomerProfileDto): void {
        this.latestProfile = profile;
        this.profileUpdatedSubject.next(profile);
    }
}
