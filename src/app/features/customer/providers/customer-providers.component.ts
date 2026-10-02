import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { PagedResult } from '../../../core/models/api-response.model';
import { CustomerProviderListDto, ProviderListQuery } from '../../../core/models/provider.model';
import { ProviderService } from '../../../core/services/provider.service';
import { ToastService } from '../../../core/services/toast.service';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

@Component({
    selector: 'app-customer-providers',
    standalone: true,
    imports: [
        CommonModule,
        PaginationComponent
    ],
    templateUrl: './customer-providers.component.html',
    styleUrl: './customer-providers.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerProvidersComponent implements OnInit {

    protected readonly providers = signal<CustomerProviderListDto[]>([]);
    protected readonly loading = signal(false);
    protected readonly searchText = signal('');
    protected readonly currentPage = signal(1);
    protected readonly pageSize = signal(10);
    protected readonly totalRecords = signal(0);
    protected readonly sortBy = signal('fullName');
    protected readonly isDescending = signal(false);

    protected readonly pageSizeOptions = [10, 25, 50, 100];
    protected readonly sortOptions = [
        { label: 'Full Name', value: 'fullName' },
        { label: 'Experience', value: 'experience' },
        { label: 'Amount', value: 'amount' }
    ];

    private serviceId = 0;

    constructor(
        private readonly providerService: ProviderService,
        private readonly toastService: ToastService,
        private readonly route: ActivatedRoute,
        private readonly router: Router
    ) { }

    ngOnInit(): void {
        this.serviceId = Number(this.route.snapshot.paramMap.get('serviceId'));

        if (!this.serviceId) {
            this.toastService.error('Invalid service id.');
            this.backToServices();
            return;
        }

        this.loadProviders();
    }

    protected loadProviders(): void {
        this.loading.set(true);

        const query: ProviderListQuery = {
            pageNumber: this.currentPage(),
            pageSize: this.pageSize(),
            search: this.searchText(),
            sortBy: this.sortBy(),
            isDescending: this.isDescending()
        };

        this.providerService.getProvidersByService(this.serviceId, query).pipe(
            finalize(() => this.loading.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.applyPagedResult(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
    }

    protected onSearchInput(event: Event): void {
        this.searchText.set((event.target as HTMLInputElement).value);
    }

    protected onSearch(): void {
        this.currentPage.set(1);
        this.loadProviders();
    }

    protected onSearchKeydown(event: KeyboardEvent): void {
        if (event.key === 'Enter') {
            event.preventDefault();
            this.onSearch();
        }
    }

    protected clearSearch(): void {
        this.searchText.set('');
        this.currentPage.set(1);
        this.loadProviders();
    }

    protected onSortChange(event: Event): void {
        this.sortBy.set((event.target as HTMLSelectElement).value);
        this.currentPage.set(1);
        this.loadProviders();
    }

    protected toggleSortDirection(): void {
        this.isDescending.update(value => !value);
        this.currentPage.set(1);
        this.loadProviders();
    }

    protected onPageSizeSelect(event: Event): void {
        this.pageSize.set(Number((event.target as HTMLSelectElement).value));
        this.currentPage.set(1);
        this.loadProviders();
    }

    protected onPageChange(page: number): void {
        this.currentPage.set(page);
        this.loadProviders();
    }

    protected onPageSizeChange(size: number): void {
        this.pageSize.set(size);
        this.currentPage.set(1);
        this.loadProviders();
    }

    protected bookService(provider: CustomerProviderListDto): void {
        this.router.navigate(
            ['/customer/book-service', provider.userId],
            {
                queryParams: {
                    serviceId: this.serviceId
                }
            }
        );
    }

    protected backToServices(): void {
        this.router.navigate(['/customer/services']);
    }

    protected initials(name: string): string {
        return name
            .split(' ')
            .filter(Boolean)
            .map(part => part.charAt(0))
            .join('')
            .slice(0, 2)
            .toUpperCase() || 'P';
    }

    protected formatAddress(provider: CustomerProviderListDto): string {
        const parts = [
            provider.address,
            provider.area,
            provider.city,
            provider.state,
            provider.pincode ? `${provider.pincode}` : null
        ]
            .map(part => part ? String(part).trim() : '')
            .filter((part): part is string => Boolean(part));

        return parts.length > 0 ? parts.join(', ') : 'Address not available';
    }

    private applyPagedResult(result: PagedResult<CustomerProviderListDto>): void {
        this.providers.set(result.items ?? []);
        this.totalRecords.set(result.totalRecords ?? 0);
        this.currentPage.set(result.pageNumber ?? this.currentPage());
        this.pageSize.set(result.pageSize ?? this.pageSize());
    }
}
