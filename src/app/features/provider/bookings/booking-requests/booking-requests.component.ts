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
    selector: 'app-booking-requests',
    standalone: true,
    imports: [
        CommonModule,
        DataTableComponent,
        PaginationComponent
    ],
    templateUrl: './booking-requests.component.html',
    styleUrl: './booking-requests.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookingRequestsComponent implements OnInit {

    protected readonly bookings = signal<ProviderBookingListDto[]>([]);
    protected readonly loading = signal(false);
    protected readonly search = signal('');
    protected readonly currentPage = signal(1);
    protected readonly pageSize = signal(10);
    protected readonly totalRecords = signal(0);
    protected readonly sortBy = signal('bookingDate');
    protected readonly sortDirection = signal<'asc' | 'desc'>('desc');
    protected readonly selectedBooking = signal<ProviderBookingListDto | null>(null);
    protected readonly rejectionReason = signal('');
    protected readonly rejectionTouched = signal(false);
    protected readonly rejectProcessing = signal(false);

    constructor(
        private readonly providerBookingService: ProviderBookingService,
        private readonly toastService: ToastService,
        private readonly router: Router
    ) { }

    ngOnInit(): void {
        this.loadBookingRequests();
    }

    protected loadBookingRequests(): void {
        this.loading.set(true);

        const query: ProviderBookingListQuery = {
            pageNumber: this.currentPage(),
            pageSize: this.pageSize(),
            search: this.search(),
            sortBy: this.sortBy(),
            isDescending: this.sortDirection() === 'desc'
        };

        this.providerBookingService.getPendingBookings(query).subscribe({
            next: (response) => {
                if (response.success) {
                    this.applyPagedResult(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load booking requests.'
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
        this.loadBookingRequests();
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
        this.loadBookingRequests();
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
        this.loadBookingRequests();
    }

    protected sortIcon(column: string): string {
        if (this.sortBy() !== column) {
            return 'bi bi-arrow-down-up';
        }

        return this.sortDirection() === 'desc' ? 'bi bi-sort-down' : 'bi bi-sort-up';
    }

    protected onPageChange(page: number): void {
        this.currentPage.set(page);
        this.loadBookingRequests();
    }

    protected onPageSizeChange(size: number): void {
        this.pageSize.set(size);
        this.currentPage.set(1);
        this.loadBookingRequests();
    }

    protected viewBooking(booking: ProviderBookingListDto): void {
        this.router.navigate(['/provider/bookings/details', booking.bookingId]);
    }

    protected acceptBooking(booking: ProviderBookingListDto): void {
        if (!confirm(`Accept booking #${booking.bookingId}?`)) {
            return;
        }

        this.providerBookingService.acceptBooking(booking.bookingId).subscribe({
            next: (response) => this.handleActionResponse(response.success, response.message),
            error: (error) => this.toastService.error(error.error?.message || 'Unable to accept booking.')
        });
    }

    protected rejectBooking(booking: ProviderBookingListDto): void {
        this.selectedBooking.set(booking);
        this.rejectionReason.set('');
        this.rejectionTouched.set(false);
        this.rejectProcessing.set(false);
    }

    protected closeRejectModal(): void {
        if (this.rejectProcessing()) {
            return;
        }

        this.clearRejectModal();
    }

    protected onRejectionReasonInput(event: Event): void {
        this.rejectionReason.set((event.target as HTMLTextAreaElement).value);
    }

    protected submitRejectBooking(): void {
        this.rejectionTouched.set(true);

        const booking = this.selectedBooking();
        const reason = this.rejectionReason().trim();

        if (!booking || !reason || reason.length > 500) {
            return;
        }

        this.rejectProcessing.set(true);

        this.providerBookingService.rejectBooking(booking.bookingId, { reason }).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.clearRejectModal();
                    this.loadBookingRequests();
                    return;
                }

                this.toastService.error(response.message);
                this.rejectProcessing.set(false);
            },
            error: (error) => {
                this.toastService.error(error.error?.message || 'Unable to reject booking.');
                this.rejectProcessing.set(false);
            }
        });
    }

    protected rejectionReasonError(): string {
        const reason = this.rejectionReason();

        if (!this.rejectionTouched()) {
            return '';
        }

        if (!reason.trim()) {
            return 'Rejection reason is required.';
        }

        if (reason.length > 500) {
            return 'Rejection reason cannot exceed 500 characters.';
        }

        return '';
    }

    protected canSubmitReject(): boolean {
        const reason = this.rejectionReason().trim();
        return Boolean(reason) && this.rejectionReason().length <= 500 && !this.rejectProcessing();
    }

    protected rowNumber(index: number): number {
        return ((this.currentPage() - 1) * this.pageSize()) + index + 1;
    }

    private handleActionResponse(success: boolean, message: string): void {
        if (success) {
            this.toastService.success(message);
            this.loadBookingRequests();
            return;
        }

        this.toastService.error(message);
    }

    private applyPagedResult(result: PagedResult<ProviderBookingListDto>): void {
        this.bookings.set(result.items ?? []);
        this.totalRecords.set(result.totalRecords ?? 0);
        this.currentPage.set(result.pageNumber ?? this.currentPage());
        this.pageSize.set(result.pageSize ?? this.pageSize());
    }

    private clearRejectModal(): void {
        this.selectedBooking.set(null);
        this.rejectionReason.set('');
        this.rejectionTouched.set(false);
        this.rejectProcessing.set(false);
    }
}
