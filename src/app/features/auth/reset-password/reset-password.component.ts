import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AppAssets } from '../../../core/constants/app-assets';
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
    selector: 'app-reset-password',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterLink
    ],
    templateUrl: './reset-password.component.html',
    styleUrl: './reset-password.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ResetPasswordComponent implements OnInit {

    private readonly fb = inject(FormBuilder);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly authService = inject(AuthService);
    private readonly toastService = inject(ToastService);

    protected readonly assets = AppAssets;
    protected readonly isSubmitting = signal(false);
    protected readonly isSuccess = signal(false);
    protected readonly isLinkInvalid = signal(false);
    protected readonly errorMessage = signal<string | null>(null);
    protected readonly showNewPassword = signal(false);
    protected readonly showConfirmPassword = signal(false);

    protected readonly token = signal('');
    protected readonly email = signal('');

    protected readonly resetPasswordForm = this.fb.nonNullable.group({
        newPassword: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]]
    }, {
        validators: [passwordsMatchValidator]
    });

    ngOnInit(): void {
        this.route.queryParamMap.subscribe(params => {
            const tokenParam = params.get('token')?.trim() ?? '';
            const emailParam = params.get('email')?.trim() ?? '';

            this.token.set(tokenParam);
            this.email.set(emailParam);

            if (!tokenParam || !emailParam) {
                this.isLinkInvalid.set(true);
            } else {
                this.isLinkInvalid.set(false);
            }
        });
    }

    protected toggleNewPassword(): void {
        this.showNewPassword.update(value => !value);
    }

    protected toggleConfirmPassword(): void {
        this.showConfirmPassword.update(value => !value);
    }

    protected onSubmit(): void {
        if (this.resetPasswordForm.invalid) {
            this.resetPasswordForm.markAllAsTouched();
            return;
        }

        if (!this.token() || !this.email()) {
            this.isLinkInvalid.set(true);
            return;
        }

        const formValues = this.resetPasswordForm.getRawValue();
        this.isSubmitting.set(true);
        this.errorMessage.set(null);

        this.authService.resetPassword({
            email: this.email(),
            token: this.token(),
            newPassword: formValues.newPassword,
            confirmPassword: formValues.confirmPassword
        }).subscribe({
            next: (response) => {
                if (response.success) {
                    this.isSuccess.set(true);
                    this.toastService.success(response.message || 'Password reset successfully.');
                } else {
                    this.errorMessage.set(response.message || 'Failed to reset password.');
                    this.toastService.error(response.message || 'Failed to reset password.');
                }
            },
            error: (error) => {
                const message = error.error?.message || 'Failed to reset password. The link may be expired or invalid.';
                this.errorMessage.set(message);
                this.toastService.error(message);
            },
            complete: () => {
                this.isSubmitting.set(false);
            }
        });
    }
}
