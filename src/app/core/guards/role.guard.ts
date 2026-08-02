import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { AppConstants } from '../constants/app.constants';
import { TokenService } from '../services/token.service';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {

    const tokenService = inject(TokenService);
    const router = inject(Router);

    if (!tokenService.isLoggedIn()) {
        return router.createUrlTree([AppConstants.ROUTES.LOGIN]);
    }

    const requiredRole = route.data['role'] as string;
    const currentRole = tokenService.getRole();

    if (currentRole?.trim().toLowerCase() === requiredRole.trim().toLowerCase()) {
        return true;
    }

    switch (currentRole?.trim()) {
        case AppConstants.ROLES.ADMIN:
            return router.createUrlTree([AppConstants.ROUTES.ADMIN_DASHBOARD]);

        case AppConstants.ROLES.CUSTOMER:
            return router.createUrlTree([AppConstants.ROUTES.CUSTOMER_DASHBOARD]);

        case AppConstants.ROLES.SERVICE_PROVIDER:
            return router.createUrlTree([AppConstants.ROUTES.PROVIDER_DASHBOARD]);

        default:
            return router.createUrlTree([AppConstants.ROUTES.LOGIN]);
    }
};
