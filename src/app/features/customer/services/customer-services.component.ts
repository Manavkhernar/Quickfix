import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { PagedResult } from '../../../core/models/api-response.model';
import { ServiceListDto, ServiceListQuery } from '../../../core/models/service.model';
import { ServiceService } from '../../../core/services/service.service';
import { ToastService } from '../../../core/services/toast.service';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

@Component({
    selector: 'app-customer-services',
    standalone: true,
    imports: [
        CommonModule,
        PaginationComponent
    ],
    templateUrl: './customer-services.component.html',
    styleUrl: './customer-services.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerServicesComponent implements OnInit {

    protected readonly services = signal<ServiceListDto[]>([]);
    protected readonly loading = signal(false);
    protected readonly searchText = signal('');
    protected readonly currentPage = signal(1);
    protected readonly pageSize = signal(10);
    protected readonly totalRecords = signal(0);
    protected readonly sortBy = signal('serviceName');
    protected readonly isDescending = signal(false);

    protected readonly pageSizeOptions = [10, 25, 50, 100];
    protected readonly sortOptions = [
        { label: 'Service Name', value: 'serviceName' },
        { label: 'Base Price', value: 'basePrice' }
    ];

    constructor(
        private readonly serviceService: ServiceService,
        private readonly toastService: ToastService,
        private readonly router: Router
    ) { }

    ngOnInit(): void {
        this.loadServices();
    }

    protected loadServices(): void {
        this.loading.set(true);

        const query: ServiceListQuery = {
            pageNumber: this.currentPage(),
            pageSize: this.pageSize(),
            search: this.searchText(),
            sortBy: this.sortBy(),
            isDescending: this.isDescending()
        };

        this.serviceService.getActiveServices(query).pipe(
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
        this.loadServices();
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
        this.loadServices();
    }

    protected onSortChange(event: Event): void {
        this.sortBy.set((event.target as HTMLSelectElement).value);
        this.currentPage.set(1);
        this.loadServices();
    }

    protected toggleSortDirection(): void {
        this.isDescending.update(value => !value);
        this.currentPage.set(1);
        this.loadServices();
    }

    protected onPageSizeSelect(event: Event): void {
        this.pageSize.set(Number((event.target as HTMLSelectElement).value));
        this.currentPage.set(1);
        this.loadServices();
    }

    protected onPageChange(page: number): void {
        this.currentPage.set(page);
        this.loadServices();
    }

    protected onPageSizeChange(size: number): void {
        this.pageSize.set(size);
        this.currentPage.set(1);
        this.loadServices();
    }

    protected viewProviders(service: ServiceListDto): void {
        if ((service.verifiedProviderCount ?? 0) === 0) {
            return;
        }
        this.router.navigate(['/customer/services', service.serviceId, 'providers']);
    }

    private applyPagedResult(result: PagedResult<ServiceListDto>): void {
        this.services.set(result.items ?? []);
        this.totalRecords.set(result.totalRecords ?? 0);
        this.currentPage.set(result.pageNumber ?? this.currentPage());
        this.pageSize.set(result.pageSize ?? this.pageSize());
    }
}
