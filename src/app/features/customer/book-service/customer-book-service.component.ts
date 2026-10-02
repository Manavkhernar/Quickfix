import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, Validators, FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { BookingCreateDto } from '../../../core/models/booking.model';
import { CustomerProviderListDto } from '../../../core/models/provider.model';
import { ServiceDto } from '../../../core/models/service.model';
import { BookingService } from '../../../core/services/booking.service';
import { CustomerProfileService } from '../../../core/services/customer-profile.service';
import { ProviderService } from '../../../core/services/provider.service';
import { ServiceService } from '../../../core/services/service.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
    selector: 'app-customer-book-service',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule
    ],
    templateUrl: './customer-book-service.component.html',
    styleUrl: './customer-book-service.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerBookServiceComponent implements OnInit {

    private readonly fb = inject(FormBuilder);
    private readonly customerProfileService = inject(CustomerProfileService);

    protected readonly service = signal<ServiceDto | null>(null);
    protected readonly provider = signal<CustomerProviderListDto | null>(null);
    protected readonly loading = signal(false);
    protected readonly submitting = signal(false);
    protected readonly minBookingDate = this.toDateTimeLocal(new Date());

    protected readonly bookingForm = this.fb.group({
        bookingDate: ['', [Validators.required]],
        address: ['', [Validators.required]],
        notes: ['']
    });

    private providerId = 0;
    private serviceId = 0;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly bookingService: BookingService,
        private readonly providerService: ProviderService,
        private readonly serviceService: ServiceService,
        private readonly toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.providerId = Number(this.route.snapshot.paramMap.get('providerId'));
        this.serviceId = Number(this.route.snapshot.queryParamMap.get('serviceId'));

        if (!this.providerId || !this.serviceId) {
            this.toastService.error('Invalid service or provider selection.');
            this.backToProviders();
            return;
        }

        this.loadCustomerAddress();
        this.loadSelection();
    }

    private loadCustomerAddress(): void {
        this.customerProfileService.getProfile({ skipLoader: true }).subscribe({
            next: (response) => {
                if (response.success && response.data) {
                    const p = response.data;
                    const parts = [
                        p.address,
                        p.area,
                        p.city,
                        p.state,
                        p.pincode ? `${p.pincode}` : null,
                        p.country
                    ].filter((part): part is string => Boolean(part?.trim()));

                    if (parts.length > 0 && !this.bookingForm.controls.address.value) {
                        this.bookingForm.patchValue({ address: parts.join(', ') });
                    }
                }
            },
            error: () => { }
        });
    }

    protected loadSelection(): void {
        this.loading.set(true);

        this.serviceService.getServiceById(this.serviceId).subscribe({
            next: (response) => {
                if (response.success) {
                    this.service.set(response.data);
                    this.loadProvider();
                    return;
                }

                this.toastService.error(response.message);
                this.finishLoading();
                this.backToProviders();
            },
            error: () => {
                this.finishLoading();
                this.backToProviders();
            }
        });
    }

    protected submitBooking(): void {
        if (!this.providerId || !this.serviceId || !this.service() || !this.provider()) {
            this.toastService.error('Invalid service or provider selection.');
            return;
        }

        if (this.bookingForm.invalid || this.isPastBookingDate()) {
            this.bookingForm.markAllAsTouched();
            return;
        }

        const formValue = this.bookingForm.getRawValue();
        const payload: BookingCreateDto = {
            serviceId: this.serviceId,
            providerId: this.providerId,
            bookingDate: formValue.bookingDate ?? '',
            address: formValue.address?.trim() ?? '',
            notes: formValue.notes?.trim() || null
        };

        this.submitting.set(true);

        this.bookingService.createBooking(payload).pipe(
            finalize(() => this.submitting.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.router.navigate(['/customer/my-bookings']);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
    }

    protected backToProviders(): void {
        if (this.serviceId) {
            this.router.navigate(['/customer/services', this.serviceId, 'providers']);
            return;
        }

        this.router.navigate(['/customer/services']);
    }

    protected isInvalid(controlName: 'bookingDate' | 'address'): boolean {
        const control = this.bookingForm.controls[controlName];
        return control.invalid && (control.dirty || control.touched);
    }

    protected isPastBookingDate(): boolean {
        const value = this.bookingForm.controls.bookingDate.value;

        if (!value) {
            return false;
        }

        return new Date(value).getTime() < Date.now();
    }

    protected formatAddress(provider?: CustomerProviderListDto | null): string {
        if (!provider) {
            return 'Address not available';
        }

        const parts = [
            provider.address,
            provider.area,
            provider.city,
            provider.state,
            provider.pincode ? `${provider.pincode}` : null
        ]
            .map(part => part ? String(part).trim() : '')
            .filter((part): part is string => Boolean(part));

        return parts.length > 0 ? parts.join(', ') : 'Address not available';
    }

    private loadProvider(): void {
        this.providerService.getProvidersByService(this.serviceId, {
            pageNumber: 1,
            pageSize: 500,
            sortBy: 'fullName',
            isDescending: false
        }).pipe(
            finalize(() => this.finishLoading())
        ).subscribe({
            next: (response) => {
                if (!response.success) {
                    this.toastService.error(response.message);
                    this.backToProviders();
                    return;
                }

                const selectedProvider = response.data.items.find(x => x.userId === this.providerId) ?? null;

                if (!selectedProvider) {
                    this.toastService.error('Selected provider is not available for this service.');
                    this.backToProviders();
                    return;
                }

                this.provider.set(selectedProvider);
            },
            error: () => {
                this.backToProviders();
            }
        });
    }

    private toDateTimeLocal(date: Date): string {
        const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
        return offsetDate.toISOString().slice(0, 16);
    }

    private finishLoading(): void {
        this.loading.set(false);
    }
}
