import { ChangeDetectionStrategy, Component, Signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { SidebarMenu } from '../../../core/models/sidebar-menu.model';
import { SIDEBAR_MENUS } from '../../../core/constants/sidebar-menu';
import { LayoutService } from '../../../core/services/layout.service';
import { TokenService } from '../../../core/services/token.service';
import { AppAssets } from '../../../core/constants/app-assets';
import { AuthService } from '../../../core/services/auth.service';
import { AppConstants } from '../../../core/constants/app.constants';
@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [
        RouterLink,
        RouterLinkActive
    ],
    templateUrl: './sidebar.component.html',
    styleUrl: './sidebar.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class SidebarComponent {

    /**
     * Sidebar collapse state
     */
    protected readonly sidebarCollapsed: Signal<boolean>;

    /**
     * Current logged-in user role
     */
    protected readonly currentRole;

    /**
     * Filtered menus
     */
    protected readonly menus: SidebarMenu[];
    protected readonly assets = AppAssets;
    constructor(
        private readonly layoutService: LayoutService,
        private readonly tokenService: TokenService,
        private readonly authService: AuthService,
        private readonly router: Router
    ) {
        this.sidebarCollapsed = this.layoutService.sidebarCollapsed;

        this.currentRole = this.tokenService.getRole();

        this.menus = SIDEBAR_MENUS.filter(menu =>
            !menu.roles ||
            menu.roles.length === 0 ||
            menu.roles.includes(this.currentRole ?? '')
        );
    }

    protected isLogout(menu: SidebarMenu): boolean {
        return menu.action === 'logout';
    }

    protected logout(): void {
        this.authService.logout();
        this.router.navigate([AppConstants.ROUTES.LOGIN]);
    }

}
