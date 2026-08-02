export const ApiEndpoints = {

    AUTH: {
        BASE: '/auth',
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        FORGOT_PASSWORD: '/auth/forgot-password',
        RESET_PASSWORD: '/auth/reset-password',
        CHANGE_PASSWORD: '/auth/change-password'
    },

    SERVICES: {
        BASE: '/Service',
        GET_ALL: '/Service/list',
        ADMIN_LIST: '/Service/admin-list',
        GET_BY_ID: (id: number) => `/Service/details/${id}`,
        CREATE: '/Service',
        UPDATE: (_id: number) => '/Service',
        DELETE: (id: number) => `/Service/${id}`,
        ACTIVATE: (id: number) => `/Service/activate/${id}`,
        DEACTIVATE: (id: number) => `/Service/deactivate/${id}`
    },

    PROVIDERS: {
        PENDING: '/Provider/pending',
        VERIFIED: '/Provider/verified',
        DETAILS: (id: number) => `/Provider/${id}`,
        APPROVE: (id: number) => `/Provider/approve/${id}`,
        REJECT: (id: number) => `/Provider/reject/${id}`
    },

    CUSTOMERS: {
        LIST: '/Customer/list',
        DETAILS: (id: number) => `/Customer/${id}`,
        ACTIVATE: (id: number) => `/Customer/activate/${id}`,
        DEACTIVATE: (id: number) => `/Customer/deactivate/${id}`
    },

    BOOKINGS: {
        LIST: '/Booking/list',
        DETAILS: (id: number) => `/Booking/${id}`
    },

    PAYMENTS: {
        LIST: '/Payment/list',
        DETAILS: (id: number) => `/Payment/details/${id}`,
        PAY: '/Payment/pay',
        MY_PAYMENTS: '/Payment/my-payments',
        BY_ID: (id: number) => `/Payment/${id}`,
        BY_BOOKING: (bookingId: number) => `/Payment/booking/${bookingId}`
    },

    REVIEWS: {
        LIST: '/Review/list',
        CREATE: '/Review',
        MY: '/Review/my-reviews',
        PROVIDER: (providerId: number) => `/Review/provider/${providerId}`,
        DETAILS: (id: number) => `/Review/${id}`,
        DELETE: (id: number) => `/Review/${id}`
    },

    DASHBOARD: {
        SUMMARY: '/Dashboard'
    }

};
