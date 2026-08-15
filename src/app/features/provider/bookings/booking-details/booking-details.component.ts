import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable } from 'rxjs';

import { ApiResponse } from '../../../../core/models/api-response.model';
import { ProviderBookingDetailsDto } from '../../../../core/models/provider-booking.model';
import { ProviderBookingService } from '../../../../core/services/provider-booking.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
    selector: 'app-provider-booking-details',
    standalone: true,
    imports: [
        CommonModule
    ],
    templateUrl: './booking-details.component.html',
    styleUrl: './booking-details.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookingDetailsComponent implements OnInit {

    protected readonly booking = signal<ProviderBookingDetailsDto | null>(null);
    protected readonly loading = signal(false);
    protected readonly actionProcessing = signal(false);
    protected readonly rejectModalOpen = signal(false);
    protected readonly rejectionReason = signal('');
    protected readonly rejectionTouched = signal(false);
    protected readonly rejectProcessing = signal(false);

    private bookingId = 0;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly providerBookingService: ProviderBookingService,
        private readonly toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.bookingId = Number(this.route.snapshot.paramMap.get('id'));

        if (!this.bookingId) {
            this.toastService.error('Invalid booking id.');
            this.backToBookings();
            return;
        }

        this.loadBookingDetails();
    }

    protected loadBookingDetails(): void {
        this.loading.set(true);

        this.providerBookingService.getBookingDetails(this.bookingId).subscribe({
            next: (response) => {
                if (response.success) {
                    this.booking.set(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(error.error?.message || 'Unable to load booking details.');
            },
            complete: () => {
                this.loading.set(false);
            }
        });
    }

    protected backToBookings(): void {
        this.router.navigate(['/provider/my-bookings']);
    }

    protected acceptBooking(): void {
        if (!confirm(`Accept booking #${this.bookingId}?`)) {
            return;
        }

        this.runAction(
            this.providerBookingService.acceptBooking(this.bookingId),
            'Unable to accept booking.'
        );
    }

    protected startWork(): void {
        if (!confirm(`Start work for booking #${this.bookingId}?`)) {
            return;
        }

        this.runAction(
            this.providerBookingService.startWork(this.bookingId),
            'Unable to start work.'
        );
    }

    protected completeWork(): void {
        if (!confirm(`Complete work for booking #${this.bookingId}?`)) {
            return;
        }

        this.runAction(
            this.providerBookingService.completeWork(this.bookingId),
            'Unable to complete work.'
        );
    }

    protected openRejectModal(): void {
        this.rejectModalOpen.set(true);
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

        const reason = this.rejectionReason().trim();
        if (!reason || reason.length > 500) {
            return;
        }

        this.rejectProcessing.set(true);

        this.providerBookingService.rejectBooking(this.bookingId, { reason }).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.clearRejectModal();
                    this.loadBookingDetails();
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

    private runAction(actionRequest: Observable<ApiResponse<string>>, errorMessage: string): void {
        this.actionProcessing.set(true);

        actionRequest.subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.loadBookingDetails();
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(error.error?.message || errorMessage);
            },
            complete: () => {
                this.actionProcessing.set(false);
            }
        });
    }

    private clearRejectModal(): void {
        this.rejectModalOpen.set(false);
        this.rejectionReason.set('');
        this.rejectionTouched.set(false);
        this.rejectProcessing.set(false);
    }
}
