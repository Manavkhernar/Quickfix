import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { finalize } from 'rxjs';

import { PagedResult } from '../../../core/models/api-response.model';
import { NotificationDto, NotificationListQuery } from '../../../core/models/notification.model';
import { NotificationService } from '../../../core/services/notification.service';
import { ToastService } from '../../../core/services/toast.service';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

type NotificationFilter = 'all' | 'unread' | 'read';

@Component({
    selector: 'app-admin-notifications',
    standalone: true,
    imports: [
        CommonModule,
        PaginationComponent
    ],
    templateUrl: './admin-notifications.component.html',
    styleUrl: './admin-notifications.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminNotificationsComponent implements OnInit {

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

        this.notificationService.getMyNotifications(query).pipe(
            finalize(() => this.loading.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.applyPagedResult(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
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
            error: () => { }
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

        this.notificationService.markAsRead(notification.notificationId).pipe(
            finalize(() => this.actionLoading.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.refreshAfterAction();
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
    }

    protected markAllAsRead(): void {
        if (this.unreadCount() === 0 || this.actionLoading()) {
            return;
        }

        this.actionLoading.set(true);

        this.notificationService.markAllAsRead().pipe(
            finalize(() => this.actionLoading.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.currentPage.set(1);
                    this.loadUnreadCount();
                    this.loadNotifications();
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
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

    private refreshAfterAction(): void {
        if (this.notifications().length === 1 && this.currentPage() > 1) {
            this.currentPage.update(page => page - 1);
        }

        this.loadUnreadCount();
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
