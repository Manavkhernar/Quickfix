import { CommonModule } from '@angular/common';
import { Component, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { AppAssets } from '../../../core/constants/app-assets';
import { AuthService } from '../../../core/services/auth.service';
import { AppConstants } from '../../../core/constants/app.constants';
import { LayoutService } from '../../../core/services/layout.service';
import { NotificationDto } from '../../../core/models/notification.model';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './navbar.component.html',
    styleUrl: './navbar.component.scss'
})
export class NavbarComponent {

    fullName = '';
    role = '';

    isDropdownOpen = false;
    isNotificationDropdownOpen = false;
    unreadCount = 0;
    notifications: NotificationDto[] = [];
    isLoadingNotifications = false;

    constructor(
        private authService: AuthService,
        private router: Router,
        private layoutService: LayoutService,
        private notificationService: NotificationService
    ) { }
    protected readonly assets = AppAssets;
    ngOnInit(): void {

        this.fullName = this.authService.getFullName() ?? 'Guest';

        this.role = this.authService.getUserRole() ?? '';

        if (this.isServiceProvider()) {
            this.loadUnreadCount();
        }

    }

    toggleSidebar(): void {
        this.layoutService.toggleSidebar();
    }

    get initials(): string {

        if (!this.fullName.trim()) {
            return 'G';
        }

        return this.fullName
            .split(' ')
            .map(name => name.charAt(0))
            .join('')
            .toUpperCase();

    }

    toggleDropdown(): void {

        this.isDropdownOpen = !this.isDropdownOpen;
        this.isNotificationDropdownOpen = false;

    }

    toggleNotificationDropdown(): void {

        if (!this.isServiceProvider()) {
            return;
        }

        this.isNotificationDropdownOpen = !this.isNotificationDropdownOpen;
        this.isDropdownOpen = false;

        if (this.isNotificationDropdownOpen) {
            this.loadLatestNotifications();
            this.loadUnreadCount();
        }

    }

    canOpenMyProfile(): boolean {

        return this.isServiceProvider();

    }

    goToMyProfile(): void {

        if (!this.canOpenMyProfile()) {
            return;
        }

        this.isDropdownOpen = false;

        this.router.navigate(['/provider/profile']);

    }

    viewAllNotifications(): void {

        if (!this.isServiceProvider()) {
            return;
        }

        this.isNotificationDropdownOpen = false;

        this.router.navigate(['/provider/notifications']);

    }

    markNotificationAsRead(notification: NotificationDto): void {

        if (!this.isServiceProvider() || notification.isRead) {
            return;
        }

        this.notificationService.markAsRead(notification.notificationId).subscribe({
            next: (response) => {
                if (response.success) {
                    notification.isRead = true;
                    this.loadUnreadCount();
                }
            },
            error: () => { }
        });

    }

    shortMessage(message: string): string {

        if (!message) {
            return '-';
        }

        return message.length > 80 ? `${message.slice(0, 80)}...` : message;

    }

    logout(): void {

        this.authService.logout();

        this.router.navigate([AppConstants.ROUTES.LOGIN]);

    }

    @HostListener('document:click')
    closeDropdown(): void {

        this.isDropdownOpen = false;

        this.isNotificationDropdownOpen = false;

    }

    stopPropagation(event: MouseEvent): void {

        event.stopPropagation();

    }

    private isServiceProvider(): boolean {

        return this.role === AppConstants.ROLES.SERVICE_PROVIDER;

    }

    private loadUnreadCount(): void {

        this.notificationService.getUnreadCount().subscribe({
            next: (response) => {
                if (response.success) {
                    this.unreadCount = response.data ?? 0;
                }
            },
            error: () => { }
        });

    }

    private loadLatestNotifications(): void {

        this.isLoadingNotifications = true;

        this.notificationService.getMyNotifications({
            pageNumber: 1,
            pageSize: 5
        }).subscribe({
            next: (response) => {
                if (response.success) {
                    this.notifications = response.data?.items ?? [];
                }
            },
            error: () => { },
            complete: () => {
                this.isLoadingNotifications = false;
            }
        });

    }

}
