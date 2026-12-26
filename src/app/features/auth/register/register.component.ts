import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { environment } from '../../../../environments/environment';
import { ApiEndpoints } from '../../../core/constants/api-endpoints';
import { AppAssets } from '../../../core/constants/app-assets';
import { AppConstants } from '../../../core/constants/app.constants';
import { ApiResponse } from '../../../core/models/api-response.model';
import { RegisterDto } from '../../../core/models/auth.model';
import { ServiceListDto } from '../../../core/models/service.model';
import { AuthService } from '../../../core/services/auth.service';
import { PostalService } from '../../../core/services/postal.service';
import { ServiceService } from '../../../core/services/service.service';
import { ToastService } from '../../../core/services/toast.service';

const passwordsMatchValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
    const password = control.get('password')?.value as string | null;
    const confirmPassword = control.get('confirmPassword')?.value as string | null;

    if (!password || !confirmPassword) {
        return null;
    }

    return password === confirmPassword ? null : { passwordMismatch: true };
};

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterLink
    ],
    templateUrl: './register.component.html',
    styleUrl: './register.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class RegisterComponent implements OnInit {

    private readonly fb = inject(FormBuilder);
    private readonly http = inject(HttpClient);
    private readonly postalService = inject(PostalService);

    protected readonly assets = AppAssets;
    protected readonly constants = AppConstants;
    protected readonly selectedRole = signal<string>(AppConstants.ROLES.CUSTOMER);
    protected readonly showPassword = signal(false);
    protected readonly showConfirmPassword = signal(false);
    protected readonly isSubmitting = signal(false);
    protected readonly isLoadingServices = signal(false);
    protected readonly isLoadingBaseAmount = signal(false);
    protected readonly isLoadingPincode = signal(false);
    protected readonly isOtherService = signal(false);
    protected readonly imagePreview = signal<string | null>(null);
    protected readonly activeServices = signal<ServiceListDto[]>([]);
    protected readonly basedAmount = signal<number | null>(null);
    protected readonly areas = signal<string[]>([]);

    private readonly servicesLoaded = signal(false);

    protected readonly registerForm = this.fb.group({
        fullName: ['', [Validators.required]],
        email: ['', [Validators.required, Validators.email]],
        phone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
        pincode: [null as number | null, [Validators.required, Validators.pattern('^[1-9][0-9]{5}$')]],
        area: ['', [Validators.required]],
        city: ['', [Validators.required]],
        state: ['', [Validators.required]],
        country: ['', [Validators.required]],
        address: ['', [Validators.required]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
        roleName: [AppConstants.ROLES.CUSTOMER as string, [Validators.required]],
        experience: [null as number | null],
        serviceId: [null as number | null],
        serviceType: [null as string | null],
        description: [null as string | null],
        amount: [null as number | null],
        customServiceName: [null as string | null],
        profileImage: [null as string | null]
    }, {
        validators: [passwordsMatchValidator]
    });

    constructor(
        private readonly authService: AuthService,
        private readonly serviceService: ServiceService,
        private readonly router: Router,
        private readonly toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.applyRoleValidators();
    }

    protected selectRole(roleName: string): void {
        this.selectedRole.set(roleName);
        this.isOtherService.set(false);
        this.basedAmount.set(null);

        this.registerForm.patchValue({
            roleName,
            experience: null,
            serviceId: null,
            serviceType: null,
            description: null,
            amount: null,
            customServiceName: null
        }, { emitEvent: false });

        this.applyRoleValidators();

        if (roleName === AppConstants.ROLES.SERVICE_PROVIDER) {
            this.loadServices();
        }
    }

    protected togglePassword(): void {
        this.showPassword.update(value => !value);
    }

    protected toggleConfirmPassword(): void {
        this.showConfirmPassword.update(value => !value);
    }

    protected onImageSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];

        if (!file) {
            return;
        }

        if (!file.type.startsWith('image/')) {
            this.toastService.warning('Please select a valid image file.');
            input.value = '';
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            const result = reader.result;

            if (typeof result === 'string') {
                this.imagePreview.set(result);
                this.registerForm.controls.profileImage.setValue(result);
            }
        };

        reader.readAsDataURL(file);
        input.value = '';
    }

    protected removeImage(): void {
        this.imagePreview.set(null);
        this.registerForm.controls.profileImage.setValue(null);
    }

    protected onServiceChange(event: Event): void {
        const value = (event.target as HTMLSelectElement).value;

        if (value === AppConstants.OTHER_SERVICE) {
            this.selectOtherService();
            return;
        }

        const serviceId = value ? Number(value) : null;

        this.registerForm.patchValue({
            serviceId,
            serviceType: serviceId ? 'Existing' : null,
            customServiceName: null
        }, { emitEvent: false });

        this.applyRoleValidators();

        if (serviceId) {
            this.loadServiceAmount(serviceId);
        } else {
            this.basedAmount.set(null);
        }
    }

    protected useExistingService(): void {
        this.isOtherService.set(false);
        this.basedAmount.set(null);

        this.registerForm.patchValue({
            serviceId: null,
            serviceType: null,
            customServiceName: null
        }, { emitEvent: false });

        this.applyRoleValidators();
        this.loadServices();
    }

    protected checkCustomServiceName(): void {
        const rawName = this.registerForm.controls.customServiceName.value?.trim();
        if (!rawName) {
            return;
        }

        this.serviceService.getAllServices(true).subscribe({
            next: (response) => {
                if (response.success && response.data) {
                    const exists = response.data.some(
                        s => s.serviceName.trim().toLowerCase() === rawName.toLowerCase()
                    );
                    if (exists) {
                        this.toastService.error('Service already exists');
                        this.registerForm.controls.customServiceName.setValue(null);
                    }
                }
            },
            error: () => { }
        });
    }

    protected onPhoneInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        const cleaned = (input.value ?? '').replace(/\D/g, '').slice(0, 10);
        if (input.value !== cleaned) {
            input.value = cleaned;
            this.registerForm.controls.phone.setValue(cleaned);
        }
    }

    protected onPincodeInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        const rawValue = input.value?.trim() ?? '';

        if (rawValue.length === 6 && /^[1-9][0-9]{5}$/.test(rawValue)) {
            this.isLoadingPincode.set(true);
            this.postalService.lookupPincode(rawValue).subscribe({
                next: (responses) => {
                    const result = responses?.[0];
                    if (result && result.Status === 'Success' && result.PostOffice && result.PostOffice.length > 0) {
                        const uniqueAreas = Array.from(
                            new Set(result.PostOffice.map(po => po.Name).filter((name): name is string => Boolean(name)))
                        ).sort();

                        this.areas.set(uniqueAreas);
                        const firstPo = result.PostOffice[0];

                        this.registerForm.patchValue({
                            city: firstPo.District || '',
                            state: firstPo.State || '',
                            country: firstPo.Country || 'India',
                            area: uniqueAreas.length === 1 ? uniqueAreas[0] : (this.registerForm.controls.area.value || '')
                        });

                        this.toastService.success('PIN code details fetched successfully.');
                    } else {
                        this.areas.set([]);
                        this.registerForm.patchValue({
                            area: '',
                            city: '',
                            state: '',
                            country: ''
                        });
                        this.toastService.error(result?.Message || 'Invalid PIN code or no records found.');
                    }
                },
                error: () => {
                    this.areas.set([]);
                    this.registerForm.patchValue({
                        area: '',
                        city: '',
                        state: '',
                        country: ''
                    });
                    this.toastService.error('Failed to lookup PIN code details.');
                    this.isLoadingPincode.set(false);
                },
                complete: () => {
                    this.isLoadingPincode.set(false);
                }
            });
        } else if (rawValue.length < 6) {
            this.areas.set([]);
            this.registerForm.patchValue({
                area: '',
                city: '',
                state: '',
                country: ''
            });
        }
    }

    protected onSubmit(): void {
        if (this.registerForm.invalid) {
            this.registerForm.markAllAsTouched();
            return;
        }

        const rawValue = this.registerForm.getRawValue();
        const isProvider = this.selectedRole() === AppConstants.ROLES.SERVICE_PROVIDER;
        const isOther = this.isOtherService();

        const payload: RegisterDto = {
            fullName: rawValue.fullName?.trim() ?? '',
            email: rawValue.email?.trim() ?? '',
            phone: rawValue.phone?.trim() ?? '',
            password: rawValue.password ?? '',
            confirmPassword: rawValue.confirmPassword ?? '',
            roleName: rawValue.roleName ?? AppConstants.ROLES.CUSTOMER,
            address: rawValue.address?.trim() ?? '',
            pincode: rawValue.pincode ? Number(rawValue.pincode) : null,
            area: rawValue.area?.trim() || null,
            city: rawValue.city?.trim() || null,
            state: rawValue.state?.trim() || null,
            country: rawValue.country?.trim() || null,
            experience: isProvider ? rawValue.experience : null,
            serviceId: isProvider && !isOther ? rawValue.serviceId : null,
            serviceType: isProvider ? (isOther ? AppConstants.OTHER_SERVICE : 'Existing') : null,
            description: isProvider ? rawValue.description?.trim() || null : null,
            amount: isProvider ? rawValue.amount : 0,
            customServiceName: isProvider && isOther ? rawValue.customServiceName?.trim() || null : null,
            profileImage: rawValue.profileImage ?? null
        };

        if (isProvider && isOther) {
            const customName = rawValue.customServiceName?.trim();
            if (!customName) {
                return;
            }

            this.isSubmitting.set(true);
            this.serviceService.getAllServices(true).subscribe({
                next: (response) => {
                    if (response.success && response.data) {
                        const exists = response.data.some(
                            s => s.serviceName.trim().toLowerCase() === customName.toLowerCase()
                        );
                        if (exists) {
                            this.toastService.error('Service already exists');
                            this.registerForm.controls.customServiceName.setValue(null);
                            this.isSubmitting.set(false);
                            return;
                        }
                    }

                    this.proceedRegistration(payload);
                },
                error: () => {
                    this.proceedRegistration(payload);
                }
            });
            return;
        }

        this.isSubmitting.set(true);
        this.proceedRegistration(payload);
    }

    private proceedRegistration(payload: RegisterDto): void {
        this.authService.register(payload).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.router.navigate(['/login']);
                }
                else {
                    this.toastService.error(response.message);
                    if (response.message === 'Service already exists') {
                        this.registerForm.controls.customServiceName.setValue(null);
                    }
                }
            },
            error: (error) => {
                const message = error.error?.message || 'Registration failed.';
                this.toastService.error(message);
                if (message === 'Service already exists') {
                    this.registerForm.controls.customServiceName.setValue(null);
                }
            },
            complete: () => {
                this.isSubmitting.set(false);
            }
        });
    }

    private loadServices(): void {
        if (this.servicesLoaded() || this.isLoadingServices()) {
            return;
        }

        this.isLoadingServices.set(true);

        this.serviceService.getAllServices(true).subscribe({
            next: (response) => {
                if (response.success) {
                    const services = response.data ?? [];
                    this.activeServices.set(services.filter(service => service.isActive));
                    this.servicesLoaded.set(true);
                }
                else {
                    this.toastService.error(response.message);
                }
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load services.'
                );
            },
            complete: () => {
                this.isLoadingServices.set(false);
            }
        });
    }

    private loadServiceAmount(serviceId: number): void {
        this.isLoadingBaseAmount.set(true);

        this.serviceService.getServiceById(serviceId, true).subscribe({
            next: (response) => {
                if (response.success && response.data) {
                    this.basedAmount.set(response.data.basePrice);
                }
                else {
                    this.basedAmount.set(null);
                    this.toastService.error(response.message || 'Unable to load service amount.');
                }
            },
            error: (error) => {
                this.basedAmount.set(null);
                this.toastService.error(
                    error.error?.message || 'Unable to load service amount.'
                );
            },
            complete: () => {
                this.isLoadingBaseAmount.set(false);
            }
        });
    }

    private selectOtherService(): void {
        this.isOtherService.set(true);
        this.basedAmount.set(null);

        this.registerForm.patchValue({
            serviceId: null,
            serviceType: AppConstants.OTHER_SERVICE,
            customServiceName: null
        }, { emitEvent: false });

        this.applyRoleValidators();
    }

    private applyRoleValidators(): void {
        const isProvider = this.selectedRole() === AppConstants.ROLES.SERVICE_PROVIDER;
        const isOther = this.isOtherService();
        const experience = this.registerForm.controls.experience;
        const serviceId = this.registerForm.controls.serviceId;
        const description = this.registerForm.controls.description;
        const amount = this.registerForm.controls.amount;
        const customServiceName = this.registerForm.controls.customServiceName;

        experience.clearValidators();
        serviceId.clearValidators();
        description.clearValidators();
        amount.clearValidators();
        customServiceName.clearValidators();

        if (isProvider) {
            experience.setValidators([Validators.required]);
            description.setValidators([Validators.required]);
            amount.setValidators([Validators.required]);

            if (isOther) {
                customServiceName.setValidators([Validators.required]);
            }
            else {
                serviceId.setValidators([Validators.required]);
            }
        }

        experience.updateValueAndValidity({ emitEvent: false });
        serviceId.updateValueAndValidity({ emitEvent: false });
        description.updateValueAndValidity({ emitEvent: false });
        amount.updateValueAndValidity({ emitEvent: false });
        customServiceName.updateValueAndValidity({ emitEvent: false });
    }
}
