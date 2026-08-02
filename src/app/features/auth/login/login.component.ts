import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { AppAssets } from "../../../core/constants/app-assets";
import { Router } from "@angular/router";
import { ToastService } from "../../../core/services/toast.service";
import { AuthService } from "../../../core/services/auth.service";
import { AppConstants } from "../../../core/constants/app.constants";

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule, RouterLink
    ],
    templateUrl: './login.component.html',
    styleUrl: './login.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginComponent {

    constructor(
        private authService: AuthService,
        private router: Router,
        private toastService: ToastService) { }

    private readonly fb = inject(FormBuilder);
    protected readonly showPassword = signal(false);
    protected readonly isSubmitting = signal(false);
    protected readonly assets = AppAssets;
    protected readonly loginForm = this.fb.nonNullable.group({
        email: ['', [Validators.email, Validators.required]],
        password: ['', [Validators.required, Validators.minLength(6)]]
    });

    protected togglePassword(): void {
        this.showPassword.update(value => !value);
    }

    protected onSubmit(): void {

        if (this.loginForm.invalid) {

            this.loginForm.markAllAsTouched();
            return;

        }

        this.isSubmitting.set(true);

        this.authService.login(this.loginForm.getRawValue()).subscribe({

            next: (response) => {

                if (response.success) {

                    this.toastService.success(response.message);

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
                else {

                    this.toastService.error(response.message);

                }

            },

            error: (error) => {

                this.toastService.error(
                    error.error?.message || 'Login failed.'
                );

            },

            complete: () => {

                this.isSubmitting.set(false);

            }

        });

    }
}
