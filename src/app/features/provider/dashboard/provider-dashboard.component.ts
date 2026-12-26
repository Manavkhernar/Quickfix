import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { ProviderDashboardDto, ProviderDashboardRecentBookingDto } from '../../../core/models/provider-dashboard.model';
import { ProviderDashboardService } from '../../../core/services/provider-dashboard.service';
import { AuthService } from '../../../core/services/auth.service';
import { ProviderProfileService } from '../../../core/services/provider-profile.service';
import { ToastService } from '../../../core/services/toast.service';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';

interface ProviderDashboardCard {
    title: string;
    value: string;
    icon: string;
    colorClass: string;
    route?: string;
    queryParams?: Record<string, string>;
}

@Component({
    selector: 'app-provider-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        RouterLink,
        DataTableComponent
    ],
    templateUrl: './provider-dashboard.component.html',
    styleUrl: './provider-dashboard.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProviderDashboardComponent implements OnInit {

    protected readonly cards = signal<ProviderDashboardCard[]>([]);
    protected readonly recentBookings = signal<ProviderDashboardRecentBookingDto[]>([]);
    protected readonly loading = signal(false);
    protected readonly fullName = signal<string>('Service Provider');

    constructor(
        private readonly providerDashboardService: ProviderDashboardService,
        private readonly authService: AuthService,
        private readonly providerProfileService: ProviderProfileService,
        private readonly toastService: ToastService,
        private readonly router: Router
    ) { }

    ngOnInit(): void {
        const name = this.authService.getFullName();
        if (name) {
            this.fullName.set(name);
        }
        this.providerProfileService.getProfile({ skipLoader: true }).subscribe({
            next: (response) => {
                if (response.success && response.data?.fullName?.trim()) {
                    this.fullName.set(response.data.fullName.trim());
                }
            },
            error: () => { }
        });
        this.loadDashboard();
    }

    protected navigateTo(card: ProviderDashboardCard): void {
        if (card.route) {
            this.router.navigate([card.route], { queryParams: card.queryParams });
        }
    }

    protected loadDashboard(): void {
        this.loading.set(true);

        this.providerDashboardService.getDashboard().pipe(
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

    protected viewBooking(booking: ProviderDashboardRecentBookingDto): void {
        this.router.navigate(['/provider/bookings/details', booking.bookingId]);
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

    private buildCards(summary: ProviderDashboardDto): ProviderDashboardCard[] {
        return [
            {
                title: 'Total Bookings',
                value: this.formatNumber(summary.totalBookings),
                icon: 'bi bi-calendar-check-fill',
                colorClass: 'bookings',
                route: '/provider/my-bookings'
            },
            {
                title: 'Pending',
                value: this.formatNumber(summary.pendingBookings),
                icon: 'bi bi-hourglass-split',
                colorClass: 'pending',
                route: '/provider/booking-requests'
            },
            {
                title: 'Accepted',
                value: this.formatNumber(summary.acceptedBookings),
                icon: 'bi bi-check2-circle',
                colorClass: 'accepted',
                route: '/provider/my-bookings'
            },
            {
                title: 'In Progress',
                value: this.formatNumber(summary.inProgressBookings),
                icon: 'bi bi-play-circle-fill',
                colorClass: 'progress-card',
                route: '/provider/my-bookings'
            },
            {
                title: 'Completed',
                value: this.formatNumber(summary.completedBookings),
                icon: 'bi bi-check-circle-fill',
                colorClass: 'completed',
                route: '/provider/my-bookings'
            },
            {
                title: 'Rejected',
                value: this.formatNumber(summary.rejectedBookings),
                icon: 'bi bi-x-circle-fill',
                colorClass: 'rejected',
                route: '/provider/my-bookings'
            },
            {
                title: 'Total Earnings',
                value: this.formatCurrency(summary.totalEarnings),
                icon: 'bi bi-cash-coin',
                colorClass: 'earnings',
                route: '/provider/earnings'
            },
            {
                title: 'Average Rating',
                value: `${(summary.averageRating ?? 0).toFixed(1)} / 5`,
                icon: 'bi bi-star-fill',
                colorClass: 'rating',
                route: '/provider/reviews'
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
