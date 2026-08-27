import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';
import { AppConstants } from '../../core/constants/app.constants';
import { BookingDetailsComponent } from './bookings/booking-details/booking-details.component';
import { BookingListComponent } from './bookings/booking-list/booking-list.component';
import { CustomerDetailsComponent } from './customers/customer-details/customer-details.component';
import { CustomerListComponent } from './customers/customer-list/customer-list.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { AdminNotificationsComponent } from './notifications/admin-notifications.component';
import { PaymentDetailsComponent } from './payments/payment-details/payment-details.component';
import { PaymentListComponent } from './payments/payment-list/payment-list.component';
import { ProviderDetailsComponent } from './providers/provider-details/provider-details.component';
import { ProvidersComponent } from './providers/providers.component';
import { ReviewDetailsComponent } from './reviews/review-details/review-details.component';
import { ReviewListComponent } from './reviews/review-list/review-list.component';
import { ServicesComponent } from './services/services.component';

export const ADMIN_ROUTES: Routes = [

    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
    },

    {
        path: 'dashboard',
        component: DashboardComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.ADMIN
        }
    },

    {
        path: 'notifications',
        component: AdminNotificationsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.ADMIN
        }
    },

    {
        path: 'services',
        component: ServicesComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.ADMIN
        }
    },

    {
        path: 'providers',
        component: ProvidersComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.ADMIN
        }
    },

    {
        path: 'providers/details/:id',
        component: ProviderDetailsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.ADMIN
        }
    },

    {
        path: 'customers',
        component: CustomerListComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.ADMIN
        }
    },

    {
        path: 'customers/details/:id',
        component: CustomerDetailsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.ADMIN
        }
    },

    {
        path: 'bookings',
        component: BookingListComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.ADMIN
        }
    },

    {
        path: 'bookings/details/:id',
        component: BookingDetailsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.ADMIN
        }
    },

    {
        path: 'payments',
        component: PaymentListComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.ADMIN
        }
    },

    {
        path: 'payments/details/:id',
        component: PaymentDetailsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.ADMIN
        }
    },

    {
        path: 'reviews',
        component: ReviewListComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.ADMIN
        }
    },

    {
        path: 'reviews/details/:id',
        component: ReviewDetailsComponent,
        canActivate: [roleGuard],
        data: {
            role: AppConstants.ROLES.ADMIN
        }
    }

];
