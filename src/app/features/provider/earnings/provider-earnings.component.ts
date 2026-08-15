import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';

import { PagedResult } from '../../../core/models/api-response.model';
import {
    ProviderEarningListDto,
    ProviderEarningsDto,
    ProviderEarningsQuery
} from '../../../core/models/provider-earnings.model';
import { ProviderEarningsService } from '../../../core/services/provider-earnings.service';
import { ToastService } from '../../../core/services/toast.service';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

interface EarningsCard {
    title: string;
    value: string;
    icon: string;
    colorClass: string;
}

@Component({
    selector: 'app-provider-earnings',
    standalone: true,
    imports: [
        CommonModule,
        DataTableComponent,
        PaginationComponent
    ],
    templateUrl: './provider-earnings.component.html',
    styleUrl: './provider-earnings.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProviderEarningsComponent implements OnInit {

    protected readonly cards = signal<EarningsCard[]>([]);
    protected readonly earnings = signal<ProviderEarningListDto[]>([]);
    protected readonly loading = signal(false);
    protected readonly search = signal('');
    protected readonly currentPage = signal(1);
    protected readonly pageSize = signal(10);
    protected readonly totalRecords = signal(0);
    protected readonly sortBy = signal('PaymentDate');
    protected readonly sortDirection = signal<'asc' | 'desc'>('desc');

    constructor(
        private readonly providerEarningsService: ProviderEarningsService,
        private readonly toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.loadEarnings();
    }

    protected loadEarnings(): void {
        this.loading.set(true);

        const query: ProviderEarningsQuery = {
            pageNumber: this.currentPage(),
            pageSize: this.pageSize(),
            search: this.search(),
            sortBy: this.sortBy(),
            isDescending: this.sortDirection() === 'desc'
        };

        this.providerEarningsService.getEarnings(query).subscribe({
            next: (response) => {
                if (response.success) {
                    this.cards.set(this.buildCards(response.data));
                    this.applyPagedResult(response.data.earnings);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load earnings.'
                );
            },
            complete: () => {
                this.loading.set(false);
            }
        });
    }

    protected onSearchInput(event: Event): void {
        this.search.set((event.target as HTMLInputElement).value);
    }

    protected onSearch(): void {
        this.currentPage.set(1);
        this.loadEarnings();
    }

    protected onSearchKeydown(event: KeyboardEvent): void {
        if (event.key === 'Enter') {
            event.preventDefault();
            this.onSearch();
        }
    }

    protected clearSearch(): void {
        this.search.set('');
        this.currentPage.set(1);
        this.loadEarnings();
    }

    protected changeSort(column: string): void {
        if (this.sortBy() === column) {
            this.sortDirection.update(value => value === 'asc' ? 'desc' : 'asc');
        }
        else {
            this.sortBy.set(column);
            this.sortDirection.set('asc');
        }

        this.currentPage.set(1);
        this.loadEarnings();
    }

    protected sortIcon(column: string): string {
        if (this.sortBy() !== column) {
            return 'bi bi-arrow-down-up';
        }

        return this.sortDirection() === 'desc' ? 'bi bi-sort-down' : 'bi bi-sort-up';
    }

    protected onPageChange(page: number): void {
        this.currentPage.set(page);
        this.loadEarnings();
    }

    protected onPageSizeChange(size: number): void {
        this.pageSize.set(size);
        this.currentPage.set(1);
        this.loadEarnings();
    }

    protected rowNumber(index: number): number {
        return ((this.currentPage() - 1) * this.pageSize()) + index + 1;
    }

    private applyPagedResult(result: PagedResult<ProviderEarningListDto>): void {
        this.earnings.set(result.items ?? []);
        this.totalRecords.set(result.totalRecords ?? 0);
        this.currentPage.set(result.pageNumber ?? this.currentPage());
        this.pageSize.set(result.pageSize ?? this.pageSize());
    }

    private buildCards(summary: ProviderEarningsDto): EarningsCard[] {
        return [
            {
                title: 'Total Earnings',
                value: this.formatCurrency(summary.totalEarnings),
                icon: 'bi bi-cash-coin',
                colorClass: 'earnings'
            },
            {
                title: 'Total Paid Jobs',
                value: this.formatNumber(summary.totalPaidJobs),
                icon: 'bi bi-briefcase-fill',
                colorClass: 'jobs'
            },
            {
                title: 'Current Month Earnings',
                value: this.formatCurrency(summary.currentMonthEarnings),
                icon: 'bi bi-calendar-month',
                colorClass: 'month'
            },
            {
                title: 'Average Earning Per Job',
                value: this.formatCurrency(summary.averageEarningPerJob),
                icon: 'bi bi-graph-up-arrow',
                colorClass: 'average'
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
