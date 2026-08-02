import { CommonModule } from '@angular/common';
import { Component, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { AppAssets } from '../../../core/constants/app-assets';
import { AuthService } from '../../../core/services/auth.service';
import { AppConstants } from '../../../core/constants/app.constants';
import { LayoutService } from '../../../core/services/layout.service';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './navbar.component.html',
    styleUrl: './navbar.component.scss'
})
export class NavbarComponent {

    fullName = '';
    role = '';

    isDropdownOpen = false;

    constructor(
        private authService: AuthService,
        private router: Router,
        private layoutService: LayoutService
    ) { }
    protected readonly assets = AppAssets;
    ngOnInit(): void {

        this.fullName = this.authService.getFullName() ?? 'Guest';

        this.role = this.authService.getUserRole() ?? '';

    }

    toggleSidebar(): void {
        this.layoutService.toggleSidebar();
    }

    get initials(): string {

        if (!this.fullName.trim()) {
            return 'G';
        }

        return this.fullName
            .split(' ')
            .map(name => name.charAt(0))
            .join('')
            .toUpperCase();

    }

    toggleDropdown(): void {

        this.isDropdownOpen = !this.isDropdownOpen;

    }

    logout(): void {

        this.authService.logout();

        this.router.navigate([AppConstants.ROUTES.LOGIN]);

    }

    @HostListener('document:click')
    closeDropdown(): void {

        this.isDropdownOpen = false;

    }

    stopPropagation(event: MouseEvent): void {

        event.stopPropagation();

    }

}