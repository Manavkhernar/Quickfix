import { PaginationParams } from './api-response.model';

export interface NotificationDto {
    notificationId: number;
    title: string;
    message: string;
    isRead: boolean;
    createdDate: string;
}

export interface NotificationListQuery extends PaginationParams {
    isRead?: boolean | null;
}
