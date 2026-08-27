import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { BookingCreateDto, BookingDetailsDto, BookingListDto, BookingListQuery } from '../models/booking.model';

@Injectable({
    providedIn: 'root'
})
export class BookingService {

    constructor(
        private readonly http: HttpClient
    ) { }

    createBooking(model: BookingCreateDto): Observable<ApiResponse<string>> {
        return this.http.post<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.BOOKINGS.CREATE}`,
            model
        );
    }

    getBookings(query: BookingListQuery): Observable<ApiResponse<PagedResult<BookingListDto>>> {
        return this.http.get<ApiResponse<PagedResult<BookingListDto>>>(
            `${environment.apiUrl}${ApiEndpoints.BOOKINGS.LIST}`,
            { params: this.buildListParams(query) }
        );
    }

    getMyBookings(query: BookingListQuery): Observable<ApiResponse<PagedResult<BookingListDto>>> {
        return this.http.get<ApiResponse<PagedResult<BookingListDto>>>(
            `${environment.apiUrl}${ApiEndpoints.BOOKINGS.MY_BOOKINGS}`,
            { params: this.buildListParams(query) }
        );
    }

    getBookingDetails(id: number): Observable<ApiResponse<BookingDetailsDto>> {
        return this.http.get<ApiResponse<BookingDetailsDto>>(
            `${environment.apiUrl}${ApiEndpoints.BOOKINGS.DETAILS(id)}`
        );
    }

    cancelBooking(id: number): Observable<ApiResponse<string>> {
        return this.http.delete<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.BOOKINGS.CANCEL(id)}`
        );
    }

    private buildListParams(query: BookingListQuery): HttpParams {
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
