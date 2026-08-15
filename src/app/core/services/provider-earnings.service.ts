import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { ApiResponse } from '../models/api-response.model';
import { ProviderEarningsDto, ProviderEarningsQuery } from '../models/provider-earnings.model';

@Injectable({
    providedIn: 'root'
})
export class ProviderEarningsService {

    constructor(
        private readonly http: HttpClient
    ) { }

    getEarnings(query: ProviderEarningsQuery): Observable<ApiResponse<ProviderEarningsDto>> {
        return this.http.get<ApiResponse<ProviderEarningsDto>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDER_EARNINGS.BASE}`,
            { params: this.buildParams(query) }
        );
    }

    private buildParams(query: ProviderEarningsQuery): HttpParams {
        let params = new HttpParams()
            .set('PageNumber', query.pageNumber)
            .set('PageSize', query.pageSize)
            .set('IsDescending', Boolean(query.isDescending));

        if (query.search?.trim()) {
            params = params.set('Search', query.search.trim());
        }

        if (query.sortBy) {
            params = params.set('SortBy', query.sortBy);
        }

        return params;
    }
}
