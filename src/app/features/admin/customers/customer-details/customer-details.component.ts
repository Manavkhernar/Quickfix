import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { CustomerDto } from '../../../../core/models/customer.model';
import { CustomerService } from '../../../../core/services/customer.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
    selector: 'app-customer-details',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './customer-details.component.html',
    styleUrl: './customer-details.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerDetailsComponent implements OnInit {

    protected readonly customer = signal<CustomerDto | null>(null);
    protected readonly loading = signal(false);
    protected readonly actionLoading = signal(false);

    private customerId = 0;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly customerService: CustomerService,
        private readonly toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.customerId = Number(this.route.snapshot.paramMap.get('id'));

        if (!this.customerId) {
            this.toastService.error('Invalid customer id.');
            this.backToCustomers();
            return;
        }

        this.loadCustomerDetails();
    }

    protected loadCustomerDetails(): void {
        this.loading.set(true);

        this.customerService.getCustomerDetails(this.customerId).subscribe({
            next: (response) => {
                if (response.success) {
                    this.customer.set(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load customer details.'
                );
            },
            complete: () => {
                this.loading.set(false);
            }
        });
    }

    protected activateCustomer(): void {
        const customer = this.customer();

        if (!customer || !confirm(`Activate customer "${customer.fullName}"?`)) {
            return;
        }

        this.actionLoading.set(true);

        this.customerService.activateCustomer(customer.userId).subscribe({
            next: (response) => this.handleActionResponse(response.success, response.message),
            error: (error) => {
                this.toastService.error(error.error?.message || 'Unable to activate customer.');
            },
            complete: () => {
                this.actionLoading.set(false);
            }
        });
    }

    protected deactivateCustomer(): void {
        const customer = this.customer();

        if (!customer || !confirm(`Deactivate customer "${customer.fullName}"?`)) {
            return;
        }

        this.actionLoading.set(true);

        this.customerService.deactivateCustomer(customer.userId).subscribe({
            next: (response) => this.handleActionResponse(response.success, response.message),
            error: (error) => {
                this.toastService.error(error.error?.message || 'Unable to deactivate customer.');
            },
            complete: () => {
                this.actionLoading.set(false);
            }
        });
    }

    protected backToCustomers(): void {
        this.router.navigate(['/admin/customers']);
    }

    protected getInitials(name: string): string {
        return name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map(part => part[0])
            .join('')
            .toUpperCase() || 'NA';
    }

    private handleActionResponse(success: boolean, message: string): void {
        if (success) {
            this.toastService.success(message);
            this.loadCustomerDetails();
            return;
        }

        this.toastService.error(message);
    }
}
