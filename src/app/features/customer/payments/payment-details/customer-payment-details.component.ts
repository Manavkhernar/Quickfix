import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { PaymentDetailsDto } from '../../../../core/models/payment.model';
import { BookingService } from '../../../../core/services/booking.service';
import { PaymentService } from '../../../../core/services/payment.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
    selector: 'app-customer-payment-details',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './customer-payment-details.component.html',
    styleUrl: './customer-payment-details.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerPaymentDetailsComponent implements OnInit {

    protected readonly payment = signal<PaymentDetailsDto | null>(null);
    protected readonly bookingNo = signal('');
    protected readonly loading = signal(false);

    private paymentId = 0;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly paymentService: PaymentService,
        private readonly bookingService: BookingService,
        private readonly toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.paymentId = Number(this.route.snapshot.paramMap.get('id'));

        if (!this.paymentId) {
            this.toastService.error('Invalid payment id.');
            this.backToPayments();
            return;
        }

        this.loadPaymentDetails();
    }

    protected loadPaymentDetails(): void {
        this.loading.set(true);
        this.bookingNo.set('');
        this.payment.set(null);

        this.paymentService.getMyPaymentDetails(this.paymentId).pipe(
            finalize(() => this.loading.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.payment.set(response.data);
                    this.bookingService.getBookingDetails(response.data.bookingId).subscribe({
                        next: bookingResponse => {
                            if (bookingResponse.success && this.payment()?.bookingId === response.data.bookingId) {
                                this.bookingNo.set(bookingResponse.data?.bookingNo ?? '');
                            }
                        },
                        error: () => { }
                    });
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
    }

    protected backToPayments(): void {
        this.router.navigate(['/customer/payments']);
    }

    protected statusBadgeClass(status: string): string {
        switch (status) {
            case 'Paid':
                return 'bg-success';
            case 'Pending':
                return 'bg-warning text-dark';
            default:
                return 'bg-secondary';
        }
    }
}
