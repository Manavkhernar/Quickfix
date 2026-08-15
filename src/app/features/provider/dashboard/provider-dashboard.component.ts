import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';

import { ProviderDashboardDto, ProviderDashboardRecentBookingDto } from '../../../core/models/provider-dashboard.model';
import { ProviderDashboardService } from '../../../core/services/provider-dashboard.service';
import { ToastService } from '../../../core/services/toast.service';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';

interface ProviderDashboardCard {
    title: string;
    value: string;
    icon: string;
    colorClass: string;
}

@Component({
    selector: 'app-provider-dashboard',
    standalone: true,
    imports: [
        CommonModule,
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

    constructor(
        private readonly providerDashboardService: ProviderDashboardService,
        private readonly toastService: ToastService,
        private readonly router: Router
    ) { }

    ngOnInit(): void {
        this.loadDashboard();
    }

    protected loadDashboard(): void {
        this.loading.set(true);

        this.providerDashboardService.getDashboard().subscribe({
            next: (response) => {
                if (response.success) {
                    this.cards.set(this.buildCards(response.data));
                    this.recentBookings.set(response.data.recentBookings ?? []);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load provider dashboard.'
                );
            },
            complete: () => {
                this.loading.set(false);
            }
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
                colorClass: 'bookings'
            },
            {
                title: 'Pending',
                value: this.formatNumber(summary.pendingBookings),
                icon: 'bi bi-hourglass-split',
                colorClass: 'pending'
            },
            {
                title: 'Accepted',
                value: this.formatNumber(summary.acceptedBookings),
                icon: 'bi bi-check2-circle',
                colorClass: 'accepted'
            },
            {
                title: 'In Progress',
                value: this.formatNumber(summary.inProgressBookings),
                icon: 'bi bi-play-circle-fill',
                colorClass: 'progress-card'
            },
            {
                title: 'Completed',
                value: this.formatNumber(summary.completedBookings),
                icon: 'bi bi-check-circle-fill',
                colorClass: 'completed'
            },
            {
                title: 'Rejected',
                value: this.formatNumber(summary.rejectedBookings),
                icon: 'bi bi-x-circle-fill',
                colorClass: 'rejected'
            },
            {
                title: 'Total Earnings',
                value: this.formatCurrency(summary.totalEarnings),
                icon: 'bi bi-cash-coin',
                colorClass: 'earnings'
            },
            {
                title: 'Average Rating',
                value: `${(summary.averageRating ?? 0).toFixed(1)} / 5`,
                icon: 'bi bi-star-fill',
                colorClass: 'rating'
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
