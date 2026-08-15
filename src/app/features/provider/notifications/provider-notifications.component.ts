import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';

import { PagedResult } from '../../../core/models/api-response.model';
import { NotificationDto, NotificationListQuery } from '../../../core/models/notification.model';
import { NotificationService } from '../../../core/services/notification.service';
import { ToastService } from '../../../core/services/toast.service';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

type NotificationFilter = 'all' | 'unread' | 'read';

@Component({
    selector: 'app-provider-notifications',
    standalone: true,
    imports: [
        CommonModule,
        PaginationComponent
    ],
    templateUrl: './provider-notifications.component.html',
    styleUrl: './provider-notifications.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProviderNotificationsComponent implements OnInit {

    protected readonly notifications = signal<NotificationDto[]>([]);
    protected readonly loading = signal(false);
    protected readonly actionLoading = signal(false);
    protected readonly unreadCount = signal(0);
    protected readonly filter = signal<NotificationFilter>('all');
    protected readonly currentPage = signal(1);
    protected readonly pageSize = signal(10);
    protected readonly totalRecords = signal(0);

    constructor(
        private readonly notificationService: NotificationService,
        private readonly toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.loadUnreadCount();
        this.loadNotifications();
    }

    protected loadNotifications(): void {
        this.loading.set(true);

        const query: NotificationListQuery = {
            pageNumber: this.currentPage(),
            pageSize: this.pageSize(),
            isRead: this.selectedReadFilter()
        };

        this.notificationService.getMyNotifications(query).subscribe({
            next: (response) => {
                if (response.success) {
                    this.applyPagedResult(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load notifications.'
                );
            },
            complete: () => {
                this.loading.set(false);
            }
        });
    }

    protected loadUnreadCount(): void {
        this.notificationService.getUnreadCount().subscribe({
            next: (response) => {
                if (response.success) {
                    this.unreadCount.set(response.data ?? 0);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load unread count.'
                );
            }
        });
    }

    protected onFilterChange(value: NotificationFilter): void {
        this.filter.set(value);
        this.currentPage.set(1);
        this.loadNotifications();
    }

    protected markAsRead(notification: NotificationDto): void {
        if (notification.isRead || this.actionLoading()) {
            return;
        }

        this.actionLoading.set(true);

        this.notificationService.markAsRead(notification.notificationId).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.loadUnreadCount();
                    this.loadNotifications();
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to mark notification as read.'
                );
            },
            complete: () => {
                this.actionLoading.set(false);
            }
        });
    }

    protected markAllAsRead(): void {
        if (this.unreadCount() === 0 || this.actionLoading()) {
            return;
        }

        this.actionLoading.set(true);

        this.notificationService.markAllAsRead().subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.loadUnreadCount();
                    this.loadNotifications();
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to mark all notifications as read.'
                );
            },
            complete: () => {
                this.actionLoading.set(false);
            }
        });
    }

    protected onPageChange(page: number): void {
        this.currentPage.set(page);
        this.loadNotifications();
    }

    protected onPageSizeChange(size: number): void {
        this.pageSize.set(size);
        this.currentPage.set(1);
        this.loadNotifications();
    }

    private applyPagedResult(result: PagedResult<NotificationDto>): void {
        this.notifications.set(result.items ?? []);
        this.totalRecords.set(result.totalRecords ?? 0);
        this.currentPage.set(result.pageNumber ?? this.currentPage());
        this.pageSize.set(result.pageSize ?? this.pageSize());
    }

    private selectedReadFilter(): boolean | null {
        if (this.filter() === 'unread') {
            return false;
        }

        if (this.filter() === 'read') {
            return true;
        }

        return null;
    }
}
