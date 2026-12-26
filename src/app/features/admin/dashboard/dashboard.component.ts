import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';

import { RouteConstants } from '../../../core/constants/route.constants';
import { AuthService } from '../../../core/services/auth.service';
import { DashboardDto } from '../../../core/models/dashboard.model';
import { DashboardService } from '../../../core/services/dashboard.service';
import { ToastService } from '../../../core/services/toast.service';

interface DashboardCard {
    title: string;
    value: string;
    icon: string;
    colorClass: string;
    route: string;
    queryParams?: Record<string, string>;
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

    protected readonly summary = signal<DashboardDto | null>(null);
    protected readonly cards = signal<DashboardCard[]>([]);
    protected readonly fullName = signal<string>('Admin');

    constructor(
        private readonly dashboardService: DashboardService,
        private readonly authService: AuthService,
        private readonly toastService: ToastService,
        private readonly router: Router
    ) { }

    ngOnInit(): void {
        const name = this.authService.getFullName();
        if (name) {
            this.fullName.set(name);
        }
        this.loadDashboard();
    }

    protected navigateTo(card: DashboardCard): void {
        if (card.route) {
            this.router.navigate([card.route], { queryParams: card.queryParams });
        }
    }

    private loadDashboard(): void {
        this.dashboardService.getDashboard().subscribe({
            next: (response) => {
                if (response.success) {
                    this.summary.set(response.data);
                    this.cards.set(this.buildCards(response.data));
                }
                else {
                    this.toastService.error(response.message);
                }
            },
            error: () => { }
        });
    }

    private buildCards(summary: DashboardDto): DashboardCard[] {
        return [
            {
                title: 'Total Customers',
                value: this.formatNumber(summary.totalCustomers),
                icon: 'bi bi-people-fill',
                colorClass: 'customers',
                route: RouteConstants.ADMIN_CUSTOMERS
            },
            {
                title: 'Total Providers',
                value: this.formatNumber(summary.totalProviders),
                icon: 'bi bi-person-workspace',
                colorClass: 'providers',
                route: RouteConstants.ADMIN_PROVIDERS
            },
            {
                title: 'Pending Providers',
                value: this.formatNumber(summary.pendingProviders),
                icon: 'bi bi-hourglass-split',
                colorClass: 'pending',
                route: RouteConstants.ADMIN_PROVIDERS
            },
            {
                title: 'Total Services',
                value: this.formatNumber(summary.totalServices),
                icon: 'bi bi-tools',
                colorClass: 'services',
                route: RouteConstants.ADMIN_SERVICES
            },
            {
                title: 'Total Bookings',
                value: this.formatNumber(summary.totalBookings),
                icon: 'bi bi-calendar-check-fill',
                colorClass: 'bookings',
                route: RouteConstants.ADMIN_BOOKINGS
            },
            {
                title: 'Completed Bookings',
                value: this.formatNumber(summary.completedBookings),
                icon: 'bi bi-check-circle-fill',
                colorClass: 'completed',
                route: RouteConstants.ADMIN_BOOKINGS
            },
            {
                title: 'Total Payments',
                value: this.formatCurrency(summary.totalPayments),
                icon: 'bi bi-cash-coin',
                colorClass: 'payments',
                route: '/admin/payments'
            },
            {
                title: 'Average Rating',
                value: summary.averageRating.toFixed(1),
                icon: 'bi bi-star-fill',
                colorClass: 'rating',
                route: '/admin/reviews'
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
