import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { AppConstants } from '../../../core/constants/app.constants';
import { ChangePasswordDto } from '../../../core/models/auth.model';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

const passwordsMatchValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
    const newPassword = control.get('newPassword')?.value as string | null;
    const confirmPassword = control.get('confirmPassword')?.value as string | null;

    if (!newPassword || !confirmPassword) {
        return null;
    }

    return newPassword === confirmPassword ? null : { passwordMismatch: true };
};

@Component({
    selector: 'app-change-password',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule
    ],
    templateUrl: './change-password.component.html',
    styleUrl: './change-password.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChangePasswordComponent {

    private readonly fb = inject(FormBuilder);

    protected readonly isSubmitting = signal(false);
    protected readonly showCurrentPassword = signal(false);
    protected readonly showNewPassword = signal(false);
    protected readonly showConfirmPassword = signal(false);

    protected readonly changePasswordForm = this.fb.nonNullable.group({
        currentPassword: ['', [Validators.required]],
        newPassword: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]]
    }, {
        validators: [passwordsMatchValidator]
    });

    constructor(
        private readonly authService: AuthService,
        private readonly router: Router,
        private readonly toastService: ToastService
    ) { }

    protected toggleCurrentPassword(): void {
        this.showCurrentPassword.update(value => !value);
    }

    protected toggleNewPassword(): void {
        this.showNewPassword.update(value => !value);
    }

    protected toggleConfirmPassword(): void {
        this.showConfirmPassword.update(value => !value);
    }

    protected updatePassword(): void {
        if (this.changePasswordForm.invalid || this.isSubmitting()) {
            this.changePasswordForm.markAllAsTouched();
            return;
        }

        const formValue = this.changePasswordForm.getRawValue();
        const payload: ChangePasswordDto = {
            currentPassword: formValue.currentPassword,
            newPassword: formValue.newPassword,
            confirmPassword: formValue.confirmPassword
        };

        this.isSubmitting.set(true);

        this.authService.changePassword(payload).pipe(
            finalize(() => this.isSubmitting.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.changePasswordForm.reset();
                    this.navigateToDashboard();
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
    }

    protected cancel(): void {
        this.navigateToDashboard();
    }

    protected confirmPasswordMismatch(): boolean {
        const confirmPassword = this.changePasswordForm.controls.confirmPassword;

        return confirmPassword.touched && Boolean(this.changePasswordForm.errors?.['passwordMismatch']);
    }

    private navigateToDashboard(): void {
        const role = this.authService.getUserRole();

        switch (role) {
            case AppConstants.ROLES.ADMIN:
                this.router.navigate([AppConstants.ROUTES.ADMIN_DASHBOARD]);
                break;

            case AppConstants.ROLES.CUSTOMER:
                this.router.navigate([AppConstants.ROUTES.CUSTOMER_DASHBOARD]);
                break;

            case AppConstants.ROLES.SERVICE_PROVIDER:
                this.router.navigate([AppConstants.ROUTES.PROVIDER_DASHBOARD]);
                break;

            default:
                this.router.navigate([AppConstants.ROUTES.LOGIN]);
                break;
        }
    }
}
