import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { CustomerDashboardDto, CustomerDashboardRecentBookingDto } from '../../../core/models/customer-dashboard.model';
import { CustomerDashboardService } from '../../../core/services/customer-dashboard.service';
import { ToastService } from '../../../core/services/toast.service';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';

interface CustomerDashboardCard {
    title: string;
    value: string;
    icon: string;
    colorClass: string;
}

@Component({
    selector: 'app-customer-dashboard',
    standalone: true,
    imports: [
        CommonModule,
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

    constructor(
        private readonly customerDashboardService: CustomerDashboardService,
        private readonly toastService: ToastService,
        private readonly router: Router
    ) { }

    ngOnInit(): void {
        this.loadDashboard();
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
                colorClass: 'bookings'
            },
            {
                title: 'Pending',
                value: this.formatNumber(summary.pendingBookings),
                icon: 'bi bi-hourglass-split',
                colorClass: 'pending'
            },
            {
                title: 'Active Bookings',
                value: this.formatNumber(summary.activeBookings),
                icon: 'bi bi-play-circle-fill',
                colorClass: 'active-card'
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
                title: 'Total Paid Amount',
                value: this.formatCurrency(summary.totalPaidAmount),
                icon: 'bi bi-cash-coin',
                colorClass: 'payments'
            },
            {
                title: 'Reviews Given',
                value: this.formatNumber(summary.reviewsGiven),
                icon: 'bi bi-star-fill',
                colorClass: 'reviews'
            },
            {
                title: 'Unread Notifications',
                value: this.formatNumber(summary.unreadNotifications),
                icon: 'bi bi-bell-fill',
                colorClass: 'notifications'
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
