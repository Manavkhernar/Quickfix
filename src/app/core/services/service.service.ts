import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { SKIP_LOADER } from '../constants/http-context.tokens';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { ServiceDto, ServiceListDto, ServiceListQuery } from '../models/service.model';

@Injectable({
    providedIn: 'root'
})
export class ServiceService {

    constructor(
        private readonly http: HttpClient
    ) { }

    getAllServices(skipLoader = false): Observable<ApiResponse<ServiceListDto[]>> {
        const context = skipLoader
            ? new HttpContext().set(SKIP_LOADER, true)
            : undefined;

        return this.http.get<ApiResponse<ServiceListDto[]>>(
            `${environment.apiUrl}${ApiEndpoints.SERVICES.GET_ALL}`,
            { context }
        );
    }

    getActiveServices(query: ServiceListQuery): Observable<ApiResponse<PagedResult<ServiceListDto>>> {
        return this.http.get<ApiResponse<PagedResult<ServiceListDto>>>(
            `${environment.apiUrl}${ApiEndpoints.SERVICES.ACTIVE}`,
            { params: this.buildListParams(query) }
        );
    }

    getServiceById(id: number, skipLoader = false): Observable<ApiResponse<ServiceDto>> {
        const context = skipLoader
            ? new HttpContext().set(SKIP_LOADER, true)
            : undefined;

        return this.http.get<ApiResponse<ServiceDto>>(
            `${environment.apiUrl}${ApiEndpoints.SERVICES.GET_BY_ID(id)}`,
            { context }
        );
    }

    getAdminServices(query: ServiceListQuery): Observable<ApiResponse<PagedResult<ServiceListDto>>> {
        let params = this.buildListParams(query);

        if (query.isActive !== null && query.isActive !== undefined) {
            params = params.set('IsActive', query.isActive);
        }

        return this.http.get<ApiResponse<PagedResult<ServiceListDto>>>(
            `${environment.apiUrl}${ApiEndpoints.SERVICES.ADMIN_LIST}`,
            { params }
        );
    }

    createService(model: ServiceDto): Observable<ApiResponse<string>> {
        return this.http.post<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.SERVICES.CREATE}`,
            model
        );
    }

    updateService(model: ServiceDto): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.SERVICES.UPDATE(model.serviceId)}`,
            model
        );
    }

    deleteService(id: number): Observable<ApiResponse<string>> {
        return this.http.delete<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.SERVICES.DELETE(id)}`
        );
    }

    activateService(id: number): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.SERVICES.ACTIVATE(id)}`,
            {}
        );
    }

    deactivateService(id: number): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.SERVICES.DEACTIVATE(id)}`,
            {}
        );
    }

    private buildListParams(query: ServiceListQuery): HttpParams {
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
