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
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

interface ServiceListDto {
    serviceId: number;
    serviceName: string;
    category: string;
    basePrice: number;
    description?: string | null;
    isActive: boolean;
}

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

    protected readonly assets = AppAssets;
    protected readonly constants = AppConstants;
    protected readonly selectedRole = signal<string>(AppConstants.ROLES.CUSTOMER);
    protected readonly showPassword = signal(false);
    protected readonly showConfirmPassword = signal(false);
    protected readonly isSubmitting = signal(false);
    protected readonly isLoadingServices = signal(false);
    protected readonly isOtherService = signal(false);
    protected readonly imagePreview = signal<string | null>(null);
    protected readonly activeServices = signal<ServiceListDto[]>([]);

    private readonly servicesLoaded = signal(false);

    protected readonly registerForm = this.fb.group({
        fullName: ['', [Validators.required]],
        email: ['', [Validators.required, Validators.email]],
        phone: ['', [Validators.required]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
        roleName: [AppConstants.ROLES.CUSTOMER as string, [Validators.required]],
        address: ['', [Validators.required]],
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
        private readonly router: Router,
        private readonly toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.applyRoleValidators();
    }

    protected selectRole(roleName: string): void {
        this.selectedRole.set(roleName);
        this.isOtherService.set(false);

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
    }

    protected useExistingService(): void {
        this.isOtherService.set(false);

        this.registerForm.patchValue({
            serviceId: null,
            serviceType: null,
            customServiceName: null
        }, { emitEvent: false });

        this.applyRoleValidators();
        this.loadServices();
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
            experience: isProvider ? rawValue.experience : null,
            serviceId: isProvider && !isOther ? rawValue.serviceId : null,
            serviceType: isProvider ? (isOther ? AppConstants.OTHER_SERVICE : 'Existing') : null,
            description: isProvider ? rawValue.description?.trim() || null : null,
            amount: isProvider ? rawValue.amount : 0,
            customServiceName: isProvider && isOther ? rawValue.customServiceName?.trim() || null : null,
            profileImage: rawValue.profileImage ?? null
        };

        this.isSubmitting.set(true);

        this.authService.register(payload).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.router.navigate(['/login']);
                }
                else {
                    this.toastService.error(response.message);
                }
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Registration failed.'
                );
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

        this.http.get<ApiResponse<ServiceListDto[]>>(
            `${environment.apiUrl}${ApiEndpoints.SERVICES.GET_ALL}`
        ).subscribe({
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

    private selectOtherService(): void {
        this.isOtherService.set(true);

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
