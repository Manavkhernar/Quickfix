import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { PaymentDetailsDto, PaymentListDto, PaymentListQuery } from '../models/payment.model';

@Injectable({
    providedIn: 'root'
})
export class PaymentService {

    constructor(
        private readonly http: HttpClient
    ) { }

    getPayments(query: PaymentListQuery): Observable<ApiResponse<PagedResult<PaymentListDto>>> {
        return this.http.get<ApiResponse<PagedResult<PaymentListDto>>>(
            `${environment.apiUrl}${ApiEndpoints.PAYMENTS.LIST}`,
            { params: this.buildListParams(query) }
        );
    }

    getPaymentDetails(id: number): Observable<ApiResponse<PaymentDetailsDto>> {
        return this.http.get<ApiResponse<PaymentDetailsDto>>(
            `${environment.apiUrl}${ApiEndpoints.PAYMENTS.DETAILS(id)}`
        );
    }

    private buildListParams(query: PaymentListQuery): HttpParams {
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

        const status = query.status?.trim();
        if (status && status !== 'All') {
            params = params.set('Status', status);
        }

        return params;
    }
}
