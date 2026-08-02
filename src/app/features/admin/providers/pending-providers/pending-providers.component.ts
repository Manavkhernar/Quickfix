import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';

import { PagedResult } from '../../../../core/models/api-response.model';
import { ProviderListDto, ProviderListQuery } from '../../../../core/models/provider.model';
import { ProviderService } from '../../../../core/services/provider.service';
import { ToastService } from '../../../../core/services/toast.service';
import { DataTableComponent } from '../../../../shared/components/data-table/data-table.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';

@Component({
    selector: 'app-pending-providers',
    standalone: true,
    imports: [
        CommonModule,
        DataTableComponent,
        PaginationComponent
    ],
    templateUrl: './pending-providers.component.html',
    styleUrl: './pending-providers.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class PendingProvidersComponent implements OnInit {

    protected readonly providers = signal<ProviderListDto[]>([]);
    protected readonly loading = signal(false);
    protected readonly search = signal('');
    protected readonly currentPage = signal(1);
    protected readonly pageSize = signal(10);
    protected readonly totalRecords = signal(0);
    protected readonly sortBy = signal('userId');
    protected readonly sortDirection = signal<'asc' | 'desc'>('asc');

    constructor(
        private readonly providerService: ProviderService,
        private readonly toastService: ToastService,
        private readonly router: Router
    ) { }

    ngOnInit(): void {
        this.loadPendingProviders();
    }

    protected loadPendingProviders(): void {
        this.loading.set(true);

        const query: ProviderListQuery = {
            pageNumber: this.currentPage(),
            pageSize: this.pageSize(),
            search: this.search(),
            sortBy: this.sortBy(),
            isDescending: this.sortDirection() === 'desc'
        };

        this.providerService.getPendingProviders(query).subscribe({
            next: (response) => {
                if (response.success) {
                    this.applyPagedResult(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load pending providers.'
                );
            },
            complete: () => {
                this.loading.set(false);
            }
        });
    }

    protected onSearchInput(event: Event): void {
        this.search.set((event.target as HTMLInputElement).value);
    }

    protected onSearch(): void {
        this.currentPage.set(1);
        this.loadPendingProviders();
    }

    protected onSearchKeydown(event: KeyboardEvent): void {
        if (event.key === 'Enter') {
            event.preventDefault();
            this.onSearch();
        }
    }

    protected clearSearch(): void {
        this.search.set('');
        this.currentPage.set(1);
        this.loadPendingProviders();
    }

    protected changeSort(column: string): void {
        if (this.sortBy() === column) {
            this.sortDirection.update(value => value === 'asc' ? 'desc' : 'asc');
        }
        else {
            this.sortBy.set(column);
            this.sortDirection.set('asc');
        }

        this.currentPage.set(1);
        this.loadPendingProviders();
    }

    protected sortIcon(column: string): string {
        if (this.sortBy() !== column) {
            return 'bi bi-arrow-down-up';
        }

        return this.sortDirection() === 'desc' ? 'bi bi-sort-down' : 'bi bi-sort-up';
    }

    protected onPageChange(page: number): void {
        this.currentPage.set(page);
        this.loadPendingProviders();
    }

    protected onPageSizeChange(size: number): void {
        this.pageSize.set(size);
        this.currentPage.set(1);
        this.loadPendingProviders();
    }

    protected viewProvider(provider: ProviderListDto): void {
        this.router.navigate(['/admin/providers/details', provider.userId]);
    }

    protected approveProvider(provider: ProviderListDto): void {
        if (!confirm(`Approve provider "${provider.fullName}"?`)) {
            return;
        }

        this.providerService.approveProvider(provider.userId).subscribe({
            next: (response) => this.handleActionResponse(response.success, response.message),
            error: (error) => this.toastService.error(error.error?.message || 'Unable to approve provider.')
        });
    }

    protected rejectProvider(provider: ProviderListDto): void {
        if (!confirm(`Reject provider "${provider.fullName}"?`)) {
            return;
        }

        this.providerService.rejectProvider(provider.userId).subscribe({
            next: (response) => this.handleActionResponse(response.success, response.message),
            error: (error) => this.toastService.error(error.error?.message || 'Unable to reject provider.')
        });
    }

    protected getInitials(name: string): string {
        return name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map(part => part[0])
            .join('')
            .toUpperCase() || 'NA';
    }

    protected hasExperience(): boolean {
        return this.providers().some(provider => provider.experience !== null && provider.experience !== undefined);
    }

    protected hasRegisteredDate(): boolean {
        return this.providers().some(provider => Boolean(provider.createdDate));
    }

    protected serviceName(provider: ProviderListDto): string {
        return provider.serviceName || provider.serviceType || '-';
    }

    private handleActionResponse(success: boolean, message: string): void {
        if (success) {
            this.toastService.success(message);
            this.loadPendingProviders();
            return;
        }

        this.toastService.error(message);
    }

    private applyPagedResult(result: PagedResult<ProviderListDto>): void {
        this.providers.set(result.items ?? []);
        this.totalRecords.set(result.totalRecords ?? 0);
        this.currentPage.set(result.pageNumber ?? this.currentPage());
        this.pageSize.set(result.pageSize ?? this.pageSize());
    }
}
