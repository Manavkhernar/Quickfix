import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { BookingDetailsDto } from '../../../../core/models/booking.model';
import { PaymentCreateDto, PaymentDetailsDto } from '../../../../core/models/payment.model';
import { ReviewCreateDto, ReviewDetailsDto } from '../../../../core/models/review.model';
import { BookingService } from '../../../../core/services/booking.service';
import { PaymentService } from '../../../../core/services/payment.service';
import { ReviewService } from '../../../../core/services/review.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
    selector: 'app-customer-booking-details',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './customer-booking-details.component.html',
    styleUrl: './customer-booking-details.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerBookingDetailsComponent implements OnInit {

    protected readonly normalTimelineSteps = [
        { key: 'Pending', label: 'Booked' },
        { key: 'Accepted', label: 'Accepted' },
        { key: 'InProgress', label: 'In Progress' },
        { key: 'Completed', label: 'Completed' }
    ];
    protected readonly rejectedTimelineSteps = [
        { key: 'Pending', label: 'Booked' },
        { key: 'Rejected', label: 'Rejected' }
    ];
    protected readonly booking = signal<BookingDetailsDto | null>(null);
    protected readonly payment = signal<PaymentDetailsDto | null>(null);
    protected readonly loading = signal(false);
    protected readonly paymentChecking = signal(false);
    protected readonly paymentChecked = signal(false);
    protected readonly review = signal<ReviewDetailsDto | null>(null);
    protected readonly reviewChecking = signal(false);
    protected readonly reviewChecked = signal(false);
    protected readonly reviewModalOpen = signal(false);
    protected readonly selectedRating = signal(0);
    protected readonly reviewComment = signal('');
    protected readonly reviewSubmitting = signal(false);
    protected readonly reviewTouched = signal(false);
    protected readonly paymentModalOpen = signal(false);
    protected readonly transectionId = signal('');
    protected readonly payProcessing = signal(false);
    protected readonly paymentMethods = ['Online'];
    protected readonly selectedPaymentMethod = signal(this.paymentMethods[0]);
    protected readonly ratingOptions = [1, 2, 3, 4, 5];

    private bookingId = 0;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly bookingService: BookingService,
        private readonly paymentService: PaymentService,
        private readonly reviewService: ReviewService,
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
        this.booking.set(null);

        this.bookingService.getBookingDetails(this.bookingId).pipe(
            finalize(() => this.loading.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.booking.set(response.data);
                    this.checkPaymentIfCompleted(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
    }

    protected backToBookings(): void {
        this.router.navigate(['/customer/my-bookings']);
    }

    protected viewPayment(): void {
        const payment = this.payment();

        if (!payment) {
            return;
        }

        this.router.navigate(['/customer/payments/details', payment.paymentId]);
    }

    protected showPayNow(item: BookingDetailsDto): boolean {
        return item.status === 'Completed' &&
            this.paymentChecked() &&
            !this.payment() &&
            !this.paymentChecking();
    }

    protected showPaidState(item: BookingDetailsDto): boolean {
        return item.status === 'Completed' && Boolean(this.payment());
    }

    protected showRateService(item: BookingDetailsDto): boolean {
        return item.status === 'Completed' &&
            this.isPaymentPaid() &&
            this.reviewChecked() &&
            !this.review() &&
            !this.reviewChecking();
    }

    protected showReviewedState(item: BookingDetailsDto): boolean {
        return item.status === 'Completed' && Boolean(this.review());
    }

    protected openPaymentModal(): void {
        this.selectedPaymentMethod.set(this.paymentMethods[0]);
        this.transectionId.set('');
        this.payProcessing.set(false);
        this.paymentModalOpen.set(true);
    }

    protected closePaymentModal(): void {
        if (this.payProcessing()) {
            return;
        }

        this.clearPaymentModal();
    }

    protected onPaymentMethodChange(event: Event): void {
        this.selectedPaymentMethod.set((event.target as HTMLSelectElement).value);
    }

    protected onTransectionIdInput(event: Event): void {
        this.transectionId.set((event.target as HTMLInputElement).value);
    }

    protected submitPayment(): void {
        const item = this.booking();

        if (!item || this.payProcessing()) {
            return;
        }

        this.payProcessing.set(true);

        this.paymentService.pay(this.buildPaymentRequest(item)).pipe(
            finalize(() => this.payProcessing.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.clearPaymentModal();
                    this.checkPaymentIfCompleted(item);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
    }

    protected showRejectionReason(item: BookingDetailsDto): boolean {
        return item.status === 'Rejected' && Boolean(item.rejectionReason?.trim());
    }

    protected openReviewModal(): void {
        this.clearReviewForm();
        this.reviewModalOpen.set(true);
    }

    protected closeReviewModal(): void {
        if (this.reviewSubmitting()) {
            return;
        }

        this.clearReviewModal();
    }

    protected selectRating(rating: number): void {
        this.selectedRating.set(rating);
        this.reviewTouched.set(true);
    }

    protected onReviewCommentInput(event: Event): void {
        this.reviewComment.set((event.target as HTMLTextAreaElement).value);
    }

    protected submitReview(): void {
        const item = this.booking();

        this.reviewTouched.set(true);

        if (!item || this.reviewSubmitting() || !this.isValidRating(this.selectedRating())) {
            return;
        }

        this.reviewSubmitting.set(true);

        this.reviewService.createReview(this.buildReviewRequest(item)).pipe(
            finalize(() => this.reviewSubmitting.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.clearReviewModal();
                    this.checkReviewIfPaid(item);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
    }

    protected viewMyReviews(): void {
        this.router.navigate(['/customer/my-reviews']);
    }

    protected timelineSteps(status: string): { key: string; label: string }[] {
        return status === 'Rejected' ? this.rejectedTimelineSteps : this.normalTimelineSteps;
    }

    protected timelineStepClass(currentStatus: string, stepKey: string): string {
        if (currentStatus === 'Rejected') {
            return stepKey === 'Rejected' ? 'rejected' : 'completed';
        }

        const currentIndex = this.normalTimelineSteps.findIndex(step => step.key === currentStatus);
        const stepIndex = this.normalTimelineSteps.findIndex(step => step.key === stepKey);

        if (currentStatus === 'Completed') {
            return 'completed';
        }

        if (stepIndex < currentIndex) {
            return 'completed';
        }

        if (stepIndex === currentIndex) {
            return 'active';
        }

        return 'upcoming';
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

    protected ratingLabel(rating: number): string {
        switch (rating) {
            case 1:
                return 'Poor';
            case 2:
                return 'Fair';
            case 3:
                return 'Good';
            case 4:
                return 'Very Good';
            case 5:
                return 'Excellent';
            default:
                return 'Select rating';
        }
    }

    protected ratingText(rating: number): string {
        return `${rating}/5 - ${this.ratingLabel(rating)}`;
    }

    protected isReviewRatingInvalid(): boolean {
        return this.reviewTouched() && !this.isValidRating(this.selectedRating());
    }

    private checkPaymentIfCompleted(item: BookingDetailsDto): void {
        this.payment.set(null);
        this.paymentChecked.set(false);
        this.paymentChecking.set(false);
        this.clearReviewState();

        if (item.status !== 'Completed') {
            return;
        }

        this.paymentChecking.set(true);

        this.paymentService.getPaymentByBookingId(item.bookingId, { skipErrorToast: true }).pipe(
            finalize(() => this.paymentChecking.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.payment.set(response.data);
                    this.checkReviewIfPaid(item);
                }

                this.paymentChecked.set(true);
            },
            error: (error) => {
                if (error.status !== 404) {
                    this.toastService.error(error.error?.message || 'Unable to check payment status.');
                }

                this.paymentChecked.set(true);
            }
        });
    }

    private clearPaymentModal(): void {
        this.paymentModalOpen.set(false);
        this.selectedPaymentMethod.set(this.paymentMethods[0]);
        this.transectionId.set('');
        this.payProcessing.set(false);
    }

    private buildPaymentRequest(item: BookingDetailsDto): PaymentCreateDto {
        return {
            bookingId: item.bookingId,
            paymentMethod: this.selectedPaymentMethod(),
            transectionId: this.transectionId().trim()
        };
    }

    private checkReviewIfPaid(item: BookingDetailsDto): void {
        this.review.set(null);
        this.reviewChecked.set(false);
        this.reviewChecking.set(false);

        if (!this.isPaymentPaid()) {
            return;
        }

        this.reviewChecking.set(true);

        this.reviewService.getReviewByBookingId(item.bookingId, { skipErrorToast: true }).pipe(
            finalize(() => this.reviewChecking.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.review.set(response.data);
                }

                this.reviewChecked.set(true);
            },
            error: (error) => {
                this.toastService.error(error.error?.message || 'Unable to check review status.');
                this.reviewChecked.set(true);
            }
        });
    }

    private isPaymentPaid(): boolean {
        return this.payment()?.paymentStatus === 'Paid';
    }

    private isValidRating(rating: number): boolean {
        return rating >= 1 && rating <= 5;
    }

    private clearReviewState(): void {
        this.review.set(null);
        this.reviewChecked.set(false);
        this.reviewChecking.set(false);
        this.clearReviewForm();
    }

    private clearReviewModal(): void {
        this.reviewModalOpen.set(false);
        this.clearReviewForm();
    }

    private clearReviewForm(): void {
        this.selectedRating.set(0);
        this.reviewComment.set('');
        this.reviewSubmitting.set(false);
        this.reviewTouched.set(false);
    }

    private buildReviewRequest(item: BookingDetailsDto): ReviewCreateDto {
        const comment = this.reviewComment().trim();

        return {
            bookingId: item.bookingId,
            rating: this.selectedRating(),
            comment: comment || null
        };
    }
}
