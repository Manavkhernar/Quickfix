import { CommonModule } from '@angular/common';
import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AppAssets } from '../../../core/constants/app-assets';
import { AuthService } from '../../../core/services/auth.service';
import { AppConstants } from '../../../core/constants/app.constants';
import { LayoutService } from '../../../core/services/layout.service';
import { NotificationDto } from '../../../core/models/notification.model';
import { NotificationService } from '../../../core/services/notification.service';
import { CustomerProfileService } from '../../../core/services/customer-profile.service';
import { ProviderProfileService } from '../../../core/services/provider-profile.service';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './navbar.component.html',
    styleUrl: './navbar.component.scss'
})
export class NavbarComponent implements OnInit, OnDestroy {

    fullName = '';
    role = '';
    profileImage: string | null = null;

    isDropdownOpen = false;
    isNotificationDropdownOpen = false;
    unreadCount = 0;
    notifications: NotificationDto[] = [];
    isLoadingNotifications = false;
    private profileSubscription?: Subscription;

    constructor(
        private authService: AuthService,
        private router: Router,
        private layoutService: LayoutService,
        private notificationService: NotificationService,
        private customerProfileService: CustomerProfileService,
        private providerProfileService: ProviderProfileService
    ) { }
    protected readonly assets = AppAssets;
    ngOnInit(): void {

        this.fullName = this.authService.getFullName() ?? 'Guest';

        this.role = this.authService.getUserRole() ?? '';

        this.loadNavbarProfile();
        this.subscribeToProfileUpdates();

        if (this.canUseNotifications()) {
            this.loadUnreadCount();
        }

    }

    ngOnDestroy(): void {
        this.profileSubscription?.unsubscribe();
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

        if (!this.canUseAccountDropdown()) {
            this.isDropdownOpen = false;
            return;
        }

        this.isDropdownOpen = !this.isDropdownOpen;
        this.isNotificationDropdownOpen = false;

    }

    toggleNotificationDropdown(): void {

        if (!this.canUseNotifications()) {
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

        return this.isServiceProvider() || this.isCustomer();

    }

    goToMyProfile(): void {

        if (!this.canOpenMyProfile()) {
            return;
        }

        this.isDropdownOpen = false;

        if (this.isServiceProvider()) {
            this.router.navigate(['/provider/profile']);
            return;
        }

        if (this.isCustomer()) {
            this.router.navigate(['/customer/profile']);
        }

    }

    viewAllNotifications(): void {

        if (!this.canUseNotifications()) {
            return;
        }

        this.isNotificationDropdownOpen = false;

        if (this.isAdmin()) {
            this.router.navigate(['/admin/notifications']);
            return;
        }

        if (this.isServiceProvider()) {
            this.router.navigate(['/provider/notifications']);
            return;
        }

        if (this.isCustomer()) {
            this.router.navigate(['/customer/notifications']);
        }

    }

    goToChangePassword(): void {

        this.isDropdownOpen = false;

        this.router.navigate(['/account/change-password']);

    }

    markNotificationAsRead(notification: NotificationDto): void {

        if (!this.canUseNotifications() || notification.isRead) {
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

    private isCustomer(): boolean {

        return this.role === AppConstants.ROLES.CUSTOMER;

    }

    protected isAdmin(): boolean {

        return this.role === AppConstants.ROLES.ADMIN;

    }

    protected canUseAccountDropdown(): boolean {

        return this.isServiceProvider() || this.isCustomer();

    }

    private canUseNotifications(): boolean {

        return this.isAdmin() || this.isServiceProvider() || this.isCustomer();

    }

    private loadUnreadCount(): void {

        this.notificationService.getUnreadCount({ skipLoader: true }).subscribe({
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

        this.notificationService.getMyNotifications(
            {
                pageNumber: 1,
                pageSize: 5
            },
            { skipLoader: true }
        ).subscribe({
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

    private loadNavbarProfile(): void {

        if (this.isCustomer()) {
            this.customerProfileService.getProfile({ skipLoader: true }).subscribe({
                next: (response) => {
                    if (response.success && response.data) {
                        this.updateNavbarProfile(response.data.fullName, response.data.profileImage);
                    }
                },
                error: () => { }
            });
            return;
        }

        if (this.isServiceProvider()) {
            this.providerProfileService.getProfile({ skipLoader: true }).subscribe({
                next: (response) => {
                    if (response.success && response.data) {
                        this.updateNavbarProfile(response.data.fullName, response.data.profileImage);
                    }
                },
                error: () => { }
            });
        }

    }

    private subscribeToProfileUpdates(): void {

        if (this.isCustomer()) {
            this.profileSubscription = this.customerProfileService.profileUpdated$.subscribe((profile) => {
                this.updateNavbarProfile(profile.fullName, profile.profileImage);
            });
            return;
        }

        if (this.isServiceProvider()) {
            this.profileSubscription = this.providerProfileService.profileUpdated$.subscribe((profile) => {
                this.updateNavbarProfile(profile.fullName, profile.profileImage);
            });
        }

    }

    private updateNavbarProfile(fullName: string, profileImage?: string | null): void {

        this.fullName = fullName?.trim() || this.fullName;
        this.profileImage = profileImage?.trim() || null;

    }

}
