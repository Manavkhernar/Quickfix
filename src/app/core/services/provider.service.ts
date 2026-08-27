import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { CustomerProviderListDto, ProviderDto, ProviderListDto, ProviderListQuery } from '../models/provider.model';

@Injectable({
    providedIn: 'root'
})
export class ProviderService {

    constructor(
        private readonly http: HttpClient
    ) { }

    getPendingProviders(query: ProviderListQuery): Observable<ApiResponse<PagedResult<ProviderListDto>>> {
        return this.http.get<ApiResponse<PagedResult<ProviderListDto>>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDERS.PENDING}`,
            { params: this.buildListParams(query) }
        );
    }

    getVerifiedProviders(query: ProviderListQuery): Observable<ApiResponse<PagedResult<ProviderListDto>>> {
        return this.http.get<ApiResponse<PagedResult<ProviderListDto>>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDERS.VERIFIED}`,
            { params: this.buildListParams(query) }
        );
    }

    getProvidersByService(serviceId: number, query: ProviderListQuery): Observable<ApiResponse<PagedResult<CustomerProviderListDto>>> {
        return this.http.get<ApiResponse<PagedResult<CustomerProviderListDto>>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDERS.BY_SERVICE(serviceId)}`,
            { params: this.buildListParams(query) }
        );
    }

    getProviderDetails(id: number): Observable<ApiResponse<ProviderDto>> {
        return this.http.get<ApiResponse<ProviderDto>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDERS.DETAILS(id)}`
        );
    }

    approveProvider(id: number): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDERS.APPROVE(id)}`,
            {}
        );
    }

    rejectProvider(id: number): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDERS.REJECT(id)}`,
            {}
        );
    }

    private buildListParams(query: ProviderListQuery): HttpParams {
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
