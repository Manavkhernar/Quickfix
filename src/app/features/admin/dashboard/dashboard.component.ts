import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';

import { DashboardDto } from '../../../core/models/dashboard.model';
import { DashboardService } from '../../../core/services/dashboard.service';
import { ToastService } from '../../../core/services/toast.service';

interface DashboardCard {
    title: string;
    value: string;
    icon: string;
    colorClass: string;
}

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [
        CommonModule
    ],
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent implements OnInit {

    protected readonly cards = signal<DashboardCard[]>([]);

    constructor(
        private readonly dashboardService: DashboardService,
        private readonly toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.loadDashboard();
    }

    private loadDashboard(): void {
        this.dashboardService.getDashboard().subscribe({
            next: (response) => {
                if (response.success) {
                    this.cards.set(this.buildCards(response.data));
                }
                else {
                    this.toastService.error(response.message);
                }
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load dashboard.'
                );
            }
        });
    }

    private buildCards(summary: DashboardDto): DashboardCard[] {
        return [
            {
                title: 'Total Customers',
                value: this.formatNumber(summary.totalCustomers),
                icon: 'bi bi-people-fill',
                colorClass: 'customers'
            },
            {
                title: 'Total Providers',
                value: this.formatNumber(summary.totalProviders),
                icon: 'bi bi-person-workspace',
                colorClass: 'providers'
            },
            {
                title: 'Pending Providers',
                value: this.formatNumber(summary.pendingProviders),
                icon: 'bi bi-hourglass-split',
                colorClass: 'pending'
            },
            {
                title: 'Total Services',
                value: this.formatNumber(summary.totalServices),
                icon: 'bi bi-tools',
                colorClass: 'services'
            },
            {
                title: 'Total Bookings',
                value: this.formatNumber(summary.totalBookings),
                icon: 'bi bi-calendar-check-fill',
                colorClass: 'bookings'
            },
            {
                title: 'Completed Bookings',
                value: this.formatNumber(summary.completedBookings),
                icon: 'bi bi-check-circle-fill',
                colorClass: 'completed'
            },
            {
                title: 'Total Payments',
                value: this.formatCurrency(summary.totalPayments),
                icon: 'bi bi-cash-coin',
                colorClass: 'payments'
            },
            {
                title: 'Average Rating',
                value: summary.averageRating.toFixed(1),
                icon: 'bi bi-star-fill',
                colorClass: 'rating'
            }
        ];
    }

    private formatNumber(value: number): string {
        return new Intl.NumberFormat('en-IN').format(value);
    }

    private formatCurrency(value: number): string {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(value);
    }
}
