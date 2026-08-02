import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { AppConstants } from '../constants/app.constants';

export const guestGuard: CanActivateFn = () => {

    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isLoggedIn()) {
        return true;
    }

    const role = authService.getUserRole();

    switch (role) {

        case AppConstants.ROLES.ADMIN:
            return router.createUrlTree([AppConstants.ROUTES.ADMIN_DASHBOARD]);

        case AppConstants.ROLES.CUSTOMER:
            return router.createUrlTree([AppConstants.ROUTES.CUSTOMER_DASHBOARD]);

        case AppConstants.ROLES.SERVICE_PROVIDER:
            return router.createUrlTree([AppConstants.ROUTES.PROVIDER_DASHBOARD]);

        default:
            authService.logout();
            return router.createUrlTree([AppConstants.ROUTES.LOGIN]);
    }
};