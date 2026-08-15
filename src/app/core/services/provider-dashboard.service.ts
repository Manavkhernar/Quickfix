import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { ApiResponse } from '../models/api-response.model';
import { ProviderDashboardDto } from '../models/provider-dashboard.model';

@Injectable({
    providedIn: 'root'
})
export class ProviderDashboardService {

    constructor(
        private readonly http: HttpClient
    ) { }

    getDashboard(): Observable<ApiResponse<ProviderDashboardDto>> {
        return this.http.get<ApiResponse<ProviderDashboardDto>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDER_DASHBOARD.SUMMARY}`
        );
    }
}
