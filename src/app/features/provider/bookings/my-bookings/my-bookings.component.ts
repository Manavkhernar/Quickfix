import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';

import { PagedResult } from '../../../../core/models/api-response.model';
import { ProviderBookingListDto, ProviderBookingListQuery } from '../../../../core/models/provider-booking.model';
import { ProviderBookingService } from '../../../../core/services/provider-booking.service';
import { ToastService } from '../../../../core/services/toast.service';
import { DataTableComponent } from '../../../../shared/components/data-table/data-table.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';

@Component({
    selector: 'app-my-bookings',
    standalone: true,
    imports: [
        CommonModule,
        DataTableComponent,
        PaginationComponent
    ],
    templateUrl: './my-bookings.component.html',
    styleUrl: './my-bookings.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class MyBookingsComponent implements OnInit {

    protected readonly bookings = signal<ProviderBookingListDto[]>([]);
    protected readonly loading = signal(false);
    protected readonly search = signal('');
    protected readonly currentPage = signal(1);
    protected readonly pageSize = signal(10);
    protected readonly totalRecords = signal(0);
    protected readonly sortBy = signal('bookingDate');
    protected readonly sortDirection = signal<'asc' | 'desc'>('desc');
    protected readonly status = signal<string | null>(null);
    protected readonly statusOptions = [
        'Pending',
        'Accepted',
        'Rejected',
        'InProgress',
        'Completed'
    ];

    constructor(
        private readonly providerBookingService: ProviderBookingService,
        private readonly toastService: ToastService,
        private readonly router: Router
    ) { }

    ngOnInit(): void {
        this.loadMyBookings();
    }

    protected loadMyBookings(): void {
        this.loading.set(true);

        const query: ProviderBookingListQuery = {
            pageNumber: this.currentPage(),
            pageSize: this.pageSize(),
            search: this.search(),
            sortBy: this.sortBy(),
            isDescending: this.sortDirection() === 'desc',
            status: this.status()
        };

        this.providerBookingService.getMyBookings(query).subscribe({
            next: (response) => {
                if (response.success) {
                    this.applyPagedResult(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load my bookings.'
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
        this.loadMyBookings();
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
        this.loadMyBookings();
    }

    protected onStatusChange(event: Event): void {
        const value = (event.target as HTMLSelectElement).value;
        this.status.set(value || null);
        this.currentPage.set(1);
        this.loadMyBookings();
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
        this.loadMyBookings();
    }

    protected sortIcon(column: string): string {
        if (this.sortBy() !== column) {
            return 'bi bi-arrow-down-up';
        }

        return this.sortDirection() === 'desc' ? 'bi bi-sort-down' : 'bi bi-sort-up';
    }

    protected onPageChange(page: number): void {
        this.currentPage.set(page);
        this.loadMyBookings();
    }

    protected onPageSizeChange(size: number): void {
        this.pageSize.set(size);
        this.currentPage.set(1);
        this.loadMyBookings();
    }

    protected viewBooking(booking: ProviderBookingListDto): void {
        this.router.navigate(['/provider/bookings/details', booking.bookingId]);
    }

    protected rowNumber(index: number): number {
        return ((this.currentPage() - 1) * this.pageSize()) + index + 1;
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

    private applyPagedResult(result: PagedResult<ProviderBookingListDto>): void {
        this.bookings.set(result.items ?? []);
        this.totalRecords.set(result.totalRecords ?? 0);
        this.currentPage.set(result.pageNumber ?? this.currentPage());
        this.pageSize.set(result.pageSize ?? this.pageSize());
    }
}
