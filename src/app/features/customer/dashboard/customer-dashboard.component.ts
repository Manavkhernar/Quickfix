import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { CustomerDashboardDto, CustomerDashboardRecentBookingDto } from '../../../core/models/customer-dashboard.model';
import { CustomerDashboardService } from '../../../core/services/customer-dashboard.service';
import { AuthService } from '../../../core/services/auth.service';
import { CustomerProfileService } from '../../../core/services/customer-profile.service';
import { ToastService } from '../../../core/services/toast.service';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';

interface CustomerDashboardCard {
    title: string;
    value: string;
    icon: string;
    colorClass: string;
    route?: string;
    queryParams?: Record<string, string>;
}

@Component({
    selector: 'app-customer-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        RouterLink,
        DataTableComponent
    ],
    templateUrl: './customer-dashboard.component.html',
    styleUrl: './customer-dashboard.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerDashboardComponent implements OnInit {

    protected readonly cards = signal<CustomerDashboardCard[]>([]);
    protected readonly recentBookings = signal<CustomerDashboardRecentBookingDto[]>([]);
    protected readonly loading = signal(false);
    protected readonly fullName = signal<string>('Customer');

    constructor(
        private readonly customerDashboardService: CustomerDashboardService,
        private readonly authService: AuthService,
        private readonly customerProfileService: CustomerProfileService,
        private readonly toastService: ToastService,
        private readonly router: Router
    ) { }

    ngOnInit(): void {
        const name = this.authService.getFullName();
        if (name) {
            this.fullName.set(name);
        }
        this.customerProfileService.getProfile({ skipLoader: true }).subscribe({
            next: (response) => {
                if (response.success && response.data?.fullName?.trim()) {
                    this.fullName.set(response.data.fullName.trim());
                }
            },
            error: () => { }
        });
        this.loadDashboard();
    }

    protected navigateTo(card: CustomerDashboardCard): void {
        if (card.route) {
            this.router.navigate([card.route], { queryParams: card.queryParams });
        }
    }

    protected loadDashboard(): void {
        this.loading.set(true);

        this.customerDashboardService.getDashboard().pipe(
            finalize(() => this.loading.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.cards.set(this.buildCards(response.data));
                    this.recentBookings.set(response.data.recentBookings ?? []);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
    }

    protected viewBooking(booking: CustomerDashboardRecentBookingDto): void {
        this.router.navigate(['/customer/bookings/details', booking.bookingId]);
    }

    protected statusBadgeClass(status: string): string {
        switch (status) {
            case 'Pending':
                return 'bg-warning text-dark';
            case 'Accepted':
                return 'bg-primary';
            case 'Rejected':
                return 'bg-danger';
            case 'InProgress':
                return 'bg-info text-dark';
            case 'Completed':
                return 'bg-success';
            default:
                return 'bg-secondary';
        }
    }

    private buildCards(summary: CustomerDashboardDto): CustomerDashboardCard[] {
        return [
            {
                title: 'Total Bookings',
                value: this.formatNumber(summary.totalBookings),
                icon: 'bi bi-calendar-check-fill',
                colorClass: 'bookings',
                route: '/customer/my-bookings'
            },
            {
                title: 'Pending',
                value: this.formatNumber(summary.pendingBookings),
                icon: 'bi bi-hourglass-split',
                colorClass: 'pending',
                route: '/customer/my-bookings'
            },
            {
                title: 'Active Bookings',
                value: this.formatNumber(summary.activeBookings),
                icon: 'bi bi-play-circle-fill',
                colorClass: 'active-card',
                route: '/customer/my-bookings'
            },
            {
                title: 'Completed',
                value: this.formatNumber(summary.completedBookings),
                icon: 'bi bi-check-circle-fill',
                colorClass: 'completed',
                route: '/customer/my-bookings'
            },
            {
                title: 'Rejected',
                value: this.formatNumber(summary.rejectedBookings),
                icon: 'bi bi-x-circle-fill',
                colorClass: 'rejected',
                route: '/customer/my-bookings'
            },
            {
                title: 'Total Paid Amount',
                value: this.formatCurrency(summary.totalPaidAmount),
                icon: 'bi bi-cash-coin',
                colorClass: 'payments',
                route: '/customer/payments'
            },
            {
                title: 'Reviews Given',
                value: this.formatNumber(summary.reviewsGiven),
                icon: 'bi bi-star-fill',
                colorClass: 'reviews',
                route: '/customer/my-reviews'
            },
            {
                title: 'Unread Notifications',
                value: this.formatNumber(summary.unreadNotifications),
                icon: 'bi bi-bell-fill',
                colorClass: 'notifications',
                route: '/customer/notifications'
            }
        ];
    }

    private formatNumber(value: number): string {
        return new Intl.NumberFormat('en-IN').format(value ?? 0);
    }

    private formatCurrency(value: number): string {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(value ?? 0);
    }
}
