import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { ApiResponse } from '../models/api-response.model';
import { CustomerDashboardDto } from '../models/customer-dashboard.model';

@Injectable({
    providedIn: 'root'
})
export class CustomerDashboardService {

    constructor(
        private readonly http: HttpClient
    ) { }

    getDashboard(): Observable<ApiResponse<CustomerDashboardDto>> {
        return this.http.get<ApiResponse<CustomerDashboardDto>>(
            `${environment.apiUrl}${ApiEndpoints.CUSTOMER_DASHBOARD.SUMMARY}`
        );
    }
}
