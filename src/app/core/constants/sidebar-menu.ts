import { SidebarMenu } from "../models/sidebar-menu.model";
import { AppConstants } from "./app.constants";
export const SIDEBAR_MENUS: SidebarMenu[] = [

    {
        id: 'dashboard',
        title: 'Dashboard',
        icon: 'bi bi-speedometer2',
        route: '/admin/dashboard',
        roles: [
            AppConstants.ROLES.ADMIN
        ]
    },

    {
        id: 'services',
        title: 'Services',
        icon: 'bi bi-tools',
        route: '/admin/services',
        roles: [
            AppConstants.ROLES.ADMIN
        ]
    },

    {
        id: 'providers',
        title: 'Providers',
        icon: 'bi bi-person-workspace',
        route: '/admin/providers',
        roles: [
            AppConstants.ROLES.ADMIN
        ]
    },

    {
        id: 'customers',
        title: 'Customers',
        icon: 'bi bi-people',
        route: '/admin/customers',
        roles: [
            AppConstants.ROLES.ADMIN
        ]
    },

    {
        id: 'bookings',
        title: 'Bookings',
        icon: 'bi bi-calendar-check',
        route: '/admin/bookings',
        roles: [
            AppConstants.ROLES.ADMIN
        ]
    },

    {
        id: 'payments',
        title: 'Payments',
        icon: 'bi bi-credit-card',
        route: '/admin/payments',
        roles: [
            AppConstants.ROLES.ADMIN
        ]
    },

    {
        id: 'reviews',
        title: 'Reviews',
        icon: 'bi bi-star',
        route: '/admin/reviews',
        roles: [
            AppConstants.ROLES.ADMIN
        ]
    },

    {
        id: 'profile',
        title: 'Profile',
        icon: 'bi bi-person-circle',
        route: '/profile',
        roles: [
            AppConstants.ROLES.CUSTOMER
        ]
    },

    {
        id: 'provider-dashboard',
        title: 'Dashboard',
        icon: 'bi bi-speedometer2',
        route: '/provider/dashboard',
        roles: [
            AppConstants.ROLES.SERVICE_PROVIDER
        ]
    },

    {
        id: 'provider-booking-requests',
        title: 'Booking Requests',
        icon: 'bi bi-calendar-plus',
        route: '/provider/booking-requests',
        roles: [
            AppConstants.ROLES.SERVICE_PROVIDER
        ]
    },

    {
        id: 'provider-my-bookings',
        title: 'My Bookings',
        icon: 'bi bi-calendar-check',
        route: '/provider/my-bookings',
        roles: [
            AppConstants.ROLES.SERVICE_PROVIDER
        ]
    },

    {
        id: 'provider-earnings',
        title: 'Earnings',
        icon: 'bi bi-cash-coin',
        route: '/provider/earnings',
        roles: [
            AppConstants.ROLES.SERVICE_PROVIDER
        ]
    },

    {
        id: 'provider-reviews',
        title: 'Reviews',
        icon: 'bi bi-star',
        route: '/provider/reviews',
        roles: [
            AppConstants.ROLES.SERVICE_PROVIDER
        ]
    },

    {
        id: 'provider-notifications',
        title: 'Notifications',
        icon: 'bi bi-bell',
        route: '/provider/notifications',
        roles: [
            AppConstants.ROLES.SERVICE_PROVIDER
        ]
    },

    {
        id: 'provider-profile',
        title: 'Profile',
        icon: 'bi bi-person-circle',
        route: '/provider/profile',
        roles: [
            AppConstants.ROLES.SERVICE_PROVIDER
        ]
    }

];
