import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize, Observable } from 'rxjs';

import { ApiResponse } from '../../../../core/models/api-response.model';
import { PaymentDetailsDto } from '../../../../core/models/payment.model';
import { ProviderBookingDetailsDto } from '../../../../core/models/provider-booking.model';
import { PaymentService } from '../../../../core/services/payment.service';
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
    protected readonly reasonOptions = ["Schedule Conflict","Not Available","Out of Service Area","Technical Issue","Emergency","Required Parts Unavailable","Unable to Fulfill Service","Incorrect Booking Details","Other (Specify)"] as const;
    protected readonly selectedReason = signal('');
    protected readonly rejectionReason = signal('');
    protected readonly rejectionTouched = signal(false);
    protected readonly rejectProcessing = signal(false);

    // Payment collection state
    protected readonly payment = signal<PaymentDetailsDto | null>(null);
    protected readonly paymentLoading = signal(false);
    protected readonly paymentChecked = signal(false);
    protected readonly paymentModalOpen = signal(false);
    protected readonly collectProcessing = signal(false);
    protected readonly selectedMethod = signal<'COD' | 'UPI'>('COD');
    protected readonly slideProgress = signal(0);
    protected readonly isDragging = signal(false);

    private bookingId = 0;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly providerBookingService: ProviderBookingService,
        private readonly paymentService: PaymentService,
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

        this.providerBookingService.getBookingDetails(this.bookingId).pipe(
            finalize(() => this.loading.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.booking.set(response.data);
                    if (response.data.status === 'Completed') {
                        this.checkPaymentStatus(response.data.bookingId);
                    } else {
                        this.payment.set(null);
                        this.paymentChecked.set(false);
                    }
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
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
            'Accepted'
        );
    }

    protected startWork(): void {
        if (!confirm(`Start work for booking #${this.bookingId}?`)) {
            return;
        }

        this.runAction(
            this.providerBookingService.startWork(this.bookingId),
            'InProgress'
        );
    }

    protected completeWork(): void {
        if (!confirm(`Complete work for booking #${this.bookingId}?`)) {
            return;
        }

        this.runAction(
            this.providerBookingService.completeWork(this.bookingId),
            'Completed',
            () => this.checkPaymentStatus(this.bookingId)
        );
    }

    protected openRejectModal(): void {
        this.rejectModalOpen.set(true);
        this.selectedReason.set('');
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

    protected selectRejectionReason(option: string): void {
        if (this.rejectProcessing() || !this.reasonOptions.some(reason => reason === option)) return;
        this.selectedReason.set(option);
        this.rejectionReason.set(option === 'Other (Specify)' ? '' : option);
        this.rejectionTouched.set(false);
    }

    protected onRejectionReasonInput(event: Event): void {
        this.rejectionReason.set((event.target as HTMLTextAreaElement).value);
    }

    protected submitRejectBooking(): void {
        if (this.rejectProcessing()) return;
        this.rejectionTouched.set(true);
        if (!this.canSubmitReject()) return;

        const reason = this.rejectionReason().trim();
        if (!reason || reason.length > 500) {
            return;
        }

        this.rejectProcessing.set(true);

        this.providerBookingService.rejectBooking(this.bookingId, { reason }).pipe(
            finalize(() => this.rejectProcessing.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.clearRejectModal();
                    this.loadBookingDetails();
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
    }

    protected rejectionReasonError(): string {
        const reason = this.rejectionReason();

        if (!this.rejectionTouched()) {
            return '';
        }

        if (!this.selectedReason()) return 'Please select a rejection reason.';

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
        return this.reasonOptions.some(option => option === this.selectedReason()) && Boolean(reason) && this.rejectionReason().length <= 500 && !this.rejectProcessing();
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

    private runAction(
        actionRequest: Observable<ApiResponse<string>>,
        newStatus?: string,
        onSuccess?: () => void
    ): void {
        this.actionProcessing.set(true);

        actionRequest.pipe(
            finalize(() => this.actionProcessing.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    if (newStatus) {
                        this.booking.update(current => current ? { ...current, status: newStatus } : null);
                        if (onSuccess) {
                            onSuccess();
                        }
                    } else {
                        this.loadBookingDetails();
                    }
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
    }

    protected isPaymentPaid(): boolean {
        return this.payment()?.paymentStatus === 'Paid';
    }

    protected openPaymentModal(): void {
        this.selectedMethod.set('COD');
        this.slideProgress.set(0);
        this.paymentModalOpen.set(true);
    }

    protected closePaymentModal(): void {
        if (this.collectProcessing()) {
            return;
        }
        this.paymentModalOpen.set(false);
        this.slideProgress.set(0);
    }

    protected selectPaymentMethod(method: 'COD' | 'UPI'): void {
        if (this.collectProcessing() || this.isPaymentPaid()) {
            return;
        }
        this.selectedMethod.set(method);
        this.slideProgress.set(0);
    }

    protected sliderLabel(): string {
        return this.selectedMethod() === 'COD'
            ? 'Slide to Confirm Cash Received'
            : 'Slide to Confirm UPI Received';
    }

    protected onPointerDown(event: PointerEvent, track: HTMLElement): void {
        if (this.collectProcessing() || this.isPaymentPaid()) {
            return;
        }

        const target = event.currentTarget as HTMLElement;
        if (target && target.setPointerCapture) {
            target.setPointerCapture(event.pointerId);
        }

        this.isDragging.set(true);
        this.updateSlidePosition(event.clientX, track);
    }

    protected onPointerMove(event: PointerEvent, track: HTMLElement): void {
        if (!this.isDragging() || this.collectProcessing()) {
            return;
        }

        this.updateSlidePosition(event.clientX, track);
    }

    protected onPointerUp(event: PointerEvent): void {
        if (!this.isDragging()) {
            return;
        }

        this.isDragging.set(false);

        if (this.slideProgress() >= 85) {
            this.slideProgress.set(100);
            this.confirmPaymentCollection();
        } else {
            this.slideProgress.set(0);
        }
    }

    protected onPointerCancel(event: PointerEvent): void {
        this.isDragging.set(false);
        this.slideProgress.set(0);
    }

    private updateSlidePosition(clientX: number, track: HTMLElement): void {
        const rect = track.getBoundingClientRect();
        const handleWidth = 48;
        const maxDrag = rect.width - handleWidth;
        if (maxDrag <= 0) {
            return;
        }

        const offset = Math.max(0, Math.min(maxDrag, clientX - rect.left - handleWidth / 2));
        const percent = Math.round((offset / maxDrag) * 100);
        this.slideProgress.set(percent);
    }

    protected confirmPaymentCollection(): void {
        const item = this.booking();
        if (!item || this.collectProcessing() || this.isPaymentPaid()) {
            return;
        }

        this.collectProcessing.set(true);

        this.paymentService.collectPayment({
            bookingId: item.bookingId,
            paymentMethod: this.selectedMethod(),
            transectionId: ''
        }).pipe(
            finalize(() => this.collectProcessing.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message || 'Payment confirmed successfully.');
                    this.paymentModalOpen.set(false);
                    this.slideProgress.set(0);
                    this.payment.set({
                        paymentId: 0,
                        bookingId: item.bookingId,
                        customerName: item.customerName || '',
                        providerName: '',
                        serviceName: item.serviceName || '',
                        amount: item.amount ?? 0,
                        paymentMethod: this.selectedMethod(),
                        paymentStatus: 'Paid',
                        paymentDate: new Date().toISOString()
                    });
                    this.paymentChecked.set(true);
                    return;
                }

                this.toastService.error(response.message || 'Payment collection failed.');
                this.slideProgress.set(0);
            },
            error: (err) => {
                this.toastService.error(err?.error?.message || 'Failed to record payment. Please try again.');
                this.slideProgress.set(0);
            }
        });
    }

    private checkPaymentStatus(bookingId: number): void {
        this.paymentLoading.set(true);

        this.paymentService.getPaymentByBookingId(bookingId, { skipErrorToast: true }).pipe(
            finalize(() => this.paymentLoading.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success && response.data) {
                    this.payment.set(response.data);
                } else {
                    this.payment.set(null);
                }
                this.paymentChecked.set(true);
            },
            error: () => {
                this.payment.set(null);
                this.paymentChecked.set(true);
            }
        });
    }

    private clearRejectModal(): void {
        this.rejectModalOpen.set(false);
        this.selectedReason.set('');
        this.rejectionReason.set('');
        this.rejectionTouched.set(false);
        this.rejectProcessing.set(false);
    }
}
