import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AppAssets } from '../../../core/constants/app-assets';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
    selector: 'app-forgot-password',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterLink
    ],
    templateUrl: './forgot-password.component.html',
    styleUrl: './forgot-password.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ForgotPasswordComponent {

    private readonly fb = inject(FormBuilder);
    private readonly authService = inject(AuthService);
    private readonly toastService = inject(ToastService);

    protected readonly assets = AppAssets;
    protected readonly isSubmitting = signal(false);
    protected readonly isSubmitted = signal(false);
    protected readonly submittedEmail = signal('');

    protected readonly forgotPasswordForm = this.fb.nonNullable.group({
        email: ['', [Validators.required, Validators.email]]
    });

    protected onSubmit(): void {
        if (this.forgotPasswordForm.invalid) {
            this.forgotPasswordForm.markAllAsTouched();
            return;
        }

        const email = this.forgotPasswordForm.controls.email.value.trim();
        this.isSubmitting.set(true);

        this.authService.forgotPassword({ email }).subscribe({
            next: (response) => {
                this.submittedEmail.set(email);
                this.isSubmitted.set(true);
                this.toastService.success(response.message || 'If an account exists with this email, a reset link has been sent.');
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Failed to process request. Please try again later.'
                );
            },
            complete: () => {
                this.isSubmitting.set(false);
            }
        });
    }

    protected resetForm(): void {
        this.forgotPasswordForm.reset();
        this.isSubmitted.set(false);
        this.submittedEmail.set('');
    }
}
