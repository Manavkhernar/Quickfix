import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { AppConstants } from '../constants/app.constants';
import { TokenService } from '../services/token.service';
import { RouteConstants } from '../constants/route.constants';

export const authGuard: CanActivateFn = () => {

    const tokenService = inject(TokenService);
    const router = inject(Router);

    if (tokenService.isLoggedIn()) {
        return true;
    }

    return router.createUrlTree([RouteConstants.LOGIN]);
};