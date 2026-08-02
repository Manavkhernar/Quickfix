import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { ApiResponse } from '../models/api-response.model';
import { DashboardDto } from '../models/dashboard.model';

@Injectable({
    providedIn: 'root'
})
export class DashboardService {

    constructor(
        private readonly http: HttpClient
    ) { }

    getDashboard(): Observable<ApiResponse<DashboardDto>> {
        return this.http.get<ApiResponse<DashboardDto>>(
            `${environment.apiUrl}${ApiEndpoints.DASHBOARD.SUMMARY}`
        );
    }
}
