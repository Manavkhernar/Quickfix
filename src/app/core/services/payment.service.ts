import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { SKIP_ERROR_TOAST } from '../constants/http-context.tokens';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { PaymentCreateDto, PaymentDetailsDto, PaymentListDto, PaymentListQuery } from '../models/payment.model';

interface PaymentRequestOptions {
    skipErrorToast?: boolean;
}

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

    getMyPayments(query: PaymentListQuery): Observable<ApiResponse<PagedResult<PaymentListDto>>> {
        return this.http.get<ApiResponse<PagedResult<PaymentListDto>>>(
            `${environment.apiUrl}${ApiEndpoints.PAYMENTS.MY_PAYMENTS}`,
            { params: this.buildListParams(query) }
        );
    }

    getPaymentDetails(id: number): Observable<ApiResponse<PaymentDetailsDto>> {
        return this.http.get<ApiResponse<PaymentDetailsDto>>(
            `${environment.apiUrl}${ApiEndpoints.PAYMENTS.DETAILS(id)}`
        );
    }

    getMyPaymentDetails(id: number): Observable<ApiResponse<PaymentDetailsDto>> {
        return this.http.get<ApiResponse<PaymentDetailsDto>>(
            `${environment.apiUrl}${ApiEndpoints.PAYMENTS.BY_ID(id)}`
        );
    }

    getPaymentByBookingId(
        bookingId: number,
        options: PaymentRequestOptions = {}
    ): Observable<ApiResponse<PaymentDetailsDto>> {
        return this.http.get<ApiResponse<PaymentDetailsDto>>(
            `${environment.apiUrl}${ApiEndpoints.PAYMENTS.BY_BOOKING(bookingId)}`,
            { context: this.buildContext(options) }
        );
    }

    pay(model: PaymentCreateDto): Observable<ApiResponse<string>> {
        return this.http.post<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.PAYMENTS.PAY}`,
            model
        );
    }

    collectPayment(model: PaymentCreateDto): Observable<ApiResponse<string>> {
        return this.http.post<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.PAYMENTS.COLLECT}`,
            model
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

    private buildContext(options: PaymentRequestOptions): HttpContext {
        return options.skipErrorToast
            ? new HttpContext().set(SKIP_ERROR_TOAST, true)
            : new HttpContext();
    }
}
