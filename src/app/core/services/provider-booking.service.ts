import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import {
    ProviderBookingDetailsDto,
    ProviderBookingListDto,
    ProviderBookingListQuery,
    RejectBookingRequest
} from '../models/provider-booking.model';

@Injectable({
    providedIn: 'root'
})
export class ProviderBookingService {

    constructor(
        private readonly http: HttpClient
    ) { }

    getPendingBookings(query: ProviderBookingListQuery): Observable<ApiResponse<PagedResult<ProviderBookingListDto>>> {
        return this.http.get<ApiResponse<PagedResult<ProviderBookingListDto>>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDER_BOOKINGS.PENDING}`,
            { params: this.buildListParams(query) }
        );
    }

    getMyBookings(query: ProviderBookingListQuery): Observable<ApiResponse<PagedResult<ProviderBookingListDto>>> {
        return this.http.get<ApiResponse<PagedResult<ProviderBookingListDto>>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDER_BOOKINGS.MY_BOOKINGS}`,
            { params: this.buildListParams(query) }
        );
    }

    getBookingDetails(id: number): Observable<ApiResponse<ProviderBookingDetailsDto>> {
        return this.http.get<ApiResponse<ProviderBookingDetailsDto>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDER_BOOKINGS.DETAILS(id)}`
        );
    }

    acceptBooking(id: number): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDER_BOOKINGS.ACCEPT(id)}`,
            {}
        );
    }

    rejectBooking(id: number, request: RejectBookingRequest): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDER_BOOKINGS.REJECT(id)}`,
            request
        );
    }

    startWork(id: number): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDER_BOOKINGS.START(id)}`,
            {}
        );
    }

    completeWork(id: number): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.PROVIDER_BOOKINGS.COMPLETE(id)}`,
            {}
        );
    }

    private buildListParams(query: ProviderBookingListQuery): HttpParams {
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
