import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { ProviderReviewsReceivedDto, ReviewDetailsDto, ReviewListDto, ReviewListQuery } from '../models/review.model';

@Injectable({
    providedIn: 'root'
})
export class ReviewService {

    constructor(
        private readonly http: HttpClient
    ) { }

    getReviews(query: ReviewListQuery): Observable<ApiResponse<PagedResult<ReviewListDto>>> {
        return this.http.get<ApiResponse<PagedResult<ReviewListDto>>>(
            `${environment.apiUrl}${ApiEndpoints.REVIEWS.LIST}`,
            { params: this.buildListParams(query) }
        );
    }

    getReviewDetails(id: number): Observable<ApiResponse<ReviewDetailsDto>> {
        return this.http.get<ApiResponse<ReviewDetailsDto>>(
            `${environment.apiUrl}${ApiEndpoints.REVIEWS.DETAILS(id)}`
        );
    }

    getReceivedReviews(query: ReviewListQuery): Observable<ApiResponse<ProviderReviewsReceivedDto>> {
        return this.http.get<ApiResponse<ProviderReviewsReceivedDto>>(
            `${environment.apiUrl}${ApiEndpoints.REVIEWS.RECEIVED}`,
            { params: this.buildListParams(query) }
        );
    }

    private buildListParams(query: ReviewListQuery): HttpParams {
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

        if (query.rating && query.rating >= 1 && query.rating <= 5) {
            params = params.set('Rating', query.rating);
        }

        return params;
    }
}
