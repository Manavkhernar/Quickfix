import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { PaymentDetailsDto } from '../../../../core/models/payment.model';
import { PaymentService } from '../../../../core/services/payment.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
    selector: 'app-payment-details',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './payment-details.component.html',
    styleUrl: './payment-details.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class PaymentDetailsComponent implements OnInit {

    protected readonly payment = signal<PaymentDetailsDto | null>(null);
    protected readonly loading = signal(false);

    private paymentId = 0;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly paymentService: PaymentService,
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

        this.paymentService.getPaymentDetails(this.paymentId).subscribe({
            next: (response) => {
                if (response.success) {
                    this.payment.set(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load payment details.'
                );
            },
            complete: () => {
                this.loading.set(false);
            }
        });
    }

    protected backToPayments(): void {
        this.router.navigate(['/admin/payments']);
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
