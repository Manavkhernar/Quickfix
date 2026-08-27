import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiEndpoints } from '../constants/api-endpoints';
import { SKIP_ERROR_TOAST, SKIP_LOADER } from '../constants/http-context.tokens';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { NotificationDto, NotificationListQuery } from '../models/notification.model';

interface NotificationRequestOptions {
    skipLoader?: boolean;
    skipErrorToast?: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class NotificationService {

    constructor(
        private readonly http: HttpClient
    ) { }

    getMyNotifications(
        query: NotificationListQuery,
        options: NotificationRequestOptions = {}
    ): Observable<ApiResponse<PagedResult<NotificationDto>>> {
        return this.http.get<ApiResponse<PagedResult<NotificationDto>>>(
            `${environment.apiUrl}${ApiEndpoints.NOTIFICATIONS.MY}`,
            {
                params: this.buildParams(query),
                context: this.buildContext(options)
            }
        );
    }

    getUnreadCount(options: NotificationRequestOptions = {}): Observable<ApiResponse<number>> {
        return this.http.get<ApiResponse<number>>(
            `${environment.apiUrl}${ApiEndpoints.NOTIFICATIONS.UNREAD_COUNT}`,
            {
                context: this.buildContext(options)
            }
        );
    }

    markAsRead(id: number): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.NOTIFICATIONS.READ(id)}`,
            {}
        );
    }

    markAllAsRead(): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(
            `${environment.apiUrl}${ApiEndpoints.NOTIFICATIONS.READ_ALL}`,
            {}
        );
    }

    private buildParams(query: NotificationListQuery): HttpParams {
        let params = new HttpParams()
            .set('PageNumber', query.pageNumber)
            .set('PageSize', query.pageSize);

        if (query.isRead !== null && query.isRead !== undefined) {
            params = params.set('isRead', query.isRead);
        }

        return params;
    }

    private buildContext(options: NotificationRequestOptions): HttpContext {
        let context = new HttpContext();

        if (options.skipLoader) {
            context = context
                .set(SKIP_LOADER, true)
                .set(SKIP_ERROR_TOAST, true);
        }

        if (options.skipErrorToast) {
            context = context.set(SKIP_ERROR_TOAST, true);
        }

        return context;
    }
}
