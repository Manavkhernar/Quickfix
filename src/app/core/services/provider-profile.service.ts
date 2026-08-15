import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { ApiResponse } from '../models/api-response.model';
import { ProviderProfileDto, ProviderProfileUpdateDto } from '../models/provider-profile.model';

@Injectable({
    providedIn: 'root'
})
export class ProviderProfileService {

    constructor(
        private readonly http: HttpClient
    ) { }

    getProfile(): Observable<ApiResponse<ProviderProfileDto>> {
        return this.http.get<ApiResponse<ProviderProfileDto>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDER_PROFILE.BASE}`
        );
    }

    updateProfile(model: ProviderProfileUpdateDto): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDER_PROFILE.BASE}`,
            model
        );
    }
}
