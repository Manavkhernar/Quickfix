import { Routes } from '@angular/router';

import { AppConstants } from '../../core/constants/app.constants';
import { roleGuard } from '../../core/guards/role.guard';
import { CustomerBookServiceComponent } from './book-service/customer-book-service.component';
import { CustomerBookingDetailsComponent } from './bookings/booking-details/customer-booking-details.component';
import { CustomerMyBookingsComponent } from './bookings/my-bookings/customer-my-bookings.component';
import { CustomerDashboardComponent } from './dashboard/customer-dashboard.component';
import { CustomerNotificationsComponent } from './notifications/customer-notifications.component';
import { CustomerPaymentDetailsComponent } from './payments/payment-details/customer-payment-details.component';
import { CustomerPaymentsComponent } from './payments/payment-list/customer-payments.component';
import { CustomerProfileComponent } from './profile/customer-profile.component';
import { CustomerProvidersComponent } from './providers/customer-providers.component';
import { CustomerReviewsComponent } from './reviews/customer-reviews.component';
import { CustomerServicesComponent } from './services/customer-services.component';

export const CUSTOMER_ROUTES: Routes = [
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
    },
    {
        path: 'dashboard',
        component: CustomerDashboardComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.CUSTOMER
        }
    },
    {
        path: 'services',
        component: CustomerServicesComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.CUSTOMER
        }
    },
    {
        path: 'services/:serviceId/providers',
        component: CustomerProvidersComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.CUSTOMER
        }
    },
    {
        path: 'book-service/:providerId',
        component: CustomerBookServiceComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.CUSTOMER
        }
    },
    {
        path: 'my-bookings',
        component: CustomerMyBookingsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.CUSTOMER
        }
    },
    {
        path: 'bookings/details/:id',
        component: CustomerBookingDetailsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.CUSTOMER
        }
    },
    {
        path: 'payments',
        component: CustomerPaymentsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.CUSTOMER
        }
    },
    {
        path: 'payments/details/:id',
        component: CustomerPaymentDetailsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.CUSTOMER
        }
    },
    {
        path: 'my-reviews',
        component: CustomerReviewsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.CUSTOMER
        }
    },
    {
        path: 'notifications',
        component: CustomerNotificationsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.CUSTOMER
        }
    },
    {
        path: 'profile',
        component: CustomerProfileComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.CUSTOMER
        }
    }
];
