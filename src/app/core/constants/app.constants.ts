export const AppConstants = {

    // ==========================
    // Storage Keys
    // ==========================

    TOKEN_KEY: 'quickfix_token',

    USER_KEY: 'quickfix_user',

    // ==========================
    // Roles
    // ==========================

    ROLES: {

        ADMIN: 'Admin',

        CUSTOMER: 'Customer',

        SERVICE_PROVIDER: 'ServiceProvider'

    },

    // ==========================
    // Booking Status
    // ==========================

    BOOKING_STATUS: {

        PENDING: 'Pending',

        ACCEPTED: 'Accepted',

        REJECTED: 'Rejected',

        IN_PROGRESS: 'InProgress',

        COMPLETED: 'Completed'

    },

    // ==========================
    // Payment Status
    // ==========================

    PAYMENT_STATUS: {

        PAID: 'Paid'

    },

    // ==========================
    // Service
    // ==========================

    OTHER_SERVICE: 'Other',

    // ==========================
    // Email Status
    // ==========================

    EMAIL_STATUS: {

        SENT: 'Sent',

        FAILED: 'Failed'

    },

    // ==========================
    // Routes
    // ==========================

    ROUTES: {

        LOGIN: '/login',

        REGISTER: '/register',

        ADMIN_DASHBOARD: '/admin/dashboard',

        CUSTOMER_DASHBOARD: '/customer/dashboard',

        PROVIDER_DASHBOARD: '/provider/dashboard'

    }

} as const;
