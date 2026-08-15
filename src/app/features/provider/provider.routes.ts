import { Routes } from '@angular/router';

import { AppConstants } from '../../core/constants/app.constants';
import { roleGuard } from '../../core/guards/role.guard';
import { BookingDetailsComponent } from './bookings/booking-details/booking-details.component';
import { BookingRequestsComponent } from './bookings/booking-requests/booking-requests.component';
import { MyBookingsComponent } from './bookings/my-bookings/my-bookings.component';
import { ProviderDashboardComponent } from './dashboard/provider-dashboard.component';
import { ProviderEarningsComponent } from './earnings/provider-earnings.component';
import { ProviderNotificationsComponent } from './notifications/provider-notifications.component';
import { ProviderProfileComponent } from './profile/provider-profile.component';
import { ProviderReviewsComponent } from './reviews/provider-reviews.component';

export const PROVIDER_ROUTES: Routes = [
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
    },
    {
        path: 'dashboard',
        component: ProviderDashboardComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.SERVICE_PROVIDER
        }
    },
    {
        path: 'booking-requests',
        component: BookingRequestsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.SERVICE_PROVIDER
        }
    },
    {
        path: 'my-bookings',
        component: MyBookingsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.SERVICE_PROVIDER
        }
    },
    {
        path: 'bookings/details/:id',
        component: BookingDetailsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.SERVICE_PROVIDER
        }
    },
    {
        path: 'profile',
        component: ProviderProfileComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.SERVICE_PROVIDER
        }
    },
    {
        path: 'earnings',
        component: ProviderEarningsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.SERVICE_PROVIDER
        }
    },
    {
        path: 'reviews',
        component: ProviderReviewsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.SERVICE_PROVIDER
        }
    },
    {
        path: 'notifications',
        component: ProviderNotificationsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.SERVICE_PROVIDER
        }
    }
];
