import { Routes } from '@angular/router';
import { DashboardLayoutComponent } from './layouts/dashboard-layout/dashboard-layout.component';
import { PublicLayoutComponent } from './layouts/public-layout/public-layout.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [  // Default Route
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
    },

    // Public Layout
    {
        path: '',
        component: PublicLayoutComponent,
        loadChildren: () =>
            import('./features/auth/auth.routes')
                .then(m => m.AUTH_ROUTES)
    },

    {
        path: 'admin',
        component: DashboardLayoutComponent,
        canActivate: [authGuard],
        loadChildren: () =>
            import('./features/admin/admin.routes')
                .then(m => m.ADMIN_ROUTES)
    },

    {
        path: 'provider',
        component: DashboardLayoutComponent,
        canActivate: [authGuard],
        loadChildren: () =>
            import('./features/provider/provider.routes')
                .then(m => m.PROVIDER_ROUTES)
    },

    // Wildcard
    {
        path: '**',
        redirectTo: 'login'
    }
];
