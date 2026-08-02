import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { CustomerDto, CustomerListQuery } from '../models/customer.model';

@Injectable({
    providedIn: 'root'
})
export class CustomerService {

    constructor(
        private readonly http: HttpClient
    ) { }

    getCustomers(query: CustomerListQuery): Observable<ApiResponse<PagedResult<CustomerDto>>> {
        return this.http.get<ApiResponse<PagedResult<CustomerDto>>>(
            `${environment.apiUrl}${ApiEndpoints.CUSTOMERS.LIST}`,
            { params: this.buildListParams(query) }
        );
    }

    getCustomerDetails(id: number): Observable<ApiResponse<CustomerDto>> {
        return this.http.get<ApiResponse<CustomerDto>>(
            `${environment.apiUrl}${ApiEndpoints.CUSTOMERS.DETAILS(id)}`
        );
    }

    activateCustomer(id: number): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.CUSTOMERS.ACTIVATE(id)}`,
            {}
        );
    }

    deactivateCustomer(id: number): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.CUSTOMERS.DEACTIVATE(id)}`,
            {}
        );
    }

    private buildListParams(query: CustomerListQuery): HttpParams {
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

        if (query.isActive !== null && query.isActive !== undefined) {
            params = params.set('IsActive', query.isActive);
        }

        return params;
    }
}
