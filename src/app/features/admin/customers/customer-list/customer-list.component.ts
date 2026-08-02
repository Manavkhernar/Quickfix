import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';

import { PagedResult } from '../../../../core/models/api-response.model';
import { CustomerDto, CustomerListQuery } from '../../../../core/models/customer.model';
import { CustomerService } from '../../../../core/services/customer.service';
import { ToastService } from '../../../../core/services/toast.service';
import { DataTableComponent } from '../../../../shared/components/data-table/data-table.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';

@Component({
    selector: 'app-customer-list',
    standalone: true,
    imports: [
        CommonModule,
        DataTableComponent,
        PaginationComponent
    ],
    templateUrl: './customer-list.component.html',
    styleUrl: './customer-list.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerListComponent implements OnInit {

    protected readonly customers = signal<CustomerDto[]>([]);
    protected readonly loading = signal(false);
    protected readonly search = signal('');
    protected readonly currentPage = signal(1);
    protected readonly pageSize = signal(10);
    protected readonly totalRecords = signal(0);
    protected readonly sortBy = signal('userId');
    protected readonly sortDirection = signal<'asc' | 'desc'>('asc');
    protected readonly isActive = signal<boolean | null>(null);

    constructor(
        private readonly customerService: CustomerService,
        private readonly toastService: ToastService,
        private readonly router: Router
    ) { }

    ngOnInit(): void {
        this.loadCustomers();
    }

    protected loadCustomers(): void {
        this.loading.set(true);

        const query: CustomerListQuery = {
            pageNumber: this.currentPage(),
            pageSize: this.pageSize(),
            search: this.search(),
            sortBy: this.sortBy(),
            isDescending: this.sortDirection() === 'desc',
            isActive: this.isActive()
        };

        this.customerService.getCustomers(query).subscribe({
            next: (response) => {
                if (response.success) {
                    this.applyPagedResult(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load customers.'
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
        this.loadCustomers();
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
        this.loadCustomers();
    }

    protected onStatusChange(event: Event): void {
        const value = (event.target as HTMLSelectElement).value;
        this.isActive.set(value === '' ? null : value === 'true');
        this.currentPage.set(1);
        this.loadCustomers();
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
        this.loadCustomers();
    }

    protected sortIcon(column: string): string {
        if (this.sortBy() !== column) {
            return 'bi bi-arrow-down-up';
        }

        return this.sortDirection() === 'desc' ? 'bi bi-sort-down' : 'bi bi-sort-up';
    }

    protected onPageChange(page: number): void {
        this.currentPage.set(page);
        this.loadCustomers();
    }

    protected onPageSizeChange(size: number): void {
        this.pageSize.set(size);
        this.currentPage.set(1);
        this.loadCustomers();
    }

    protected viewCustomer(customer: CustomerDto): void {
        this.router.navigate(['/admin/customers/details', customer.userId]);
    }

    protected activateCustomer(customer: CustomerDto): void {
        if (!confirm(`Activate customer "${customer.fullName}"?`)) {
            return;
        }

        this.customerService.activateCustomer(customer.userId).subscribe({
            next: (response) => this.handleActionResponse(response.success, response.message),
            error: (error) => this.toastService.error(error.error?.message || 'Unable to activate customer.')
        });
    }

    protected deactivateCustomer(customer: CustomerDto): void {
        if (!confirm(`Deactivate customer "${customer.fullName}"?`)) {
            return;
        }

        this.customerService.deactivateCustomer(customer.userId).subscribe({
            next: (response) => this.handleActionResponse(response.success, response.message),
            error: (error) => this.toastService.error(error.error?.message || 'Unable to deactivate customer.')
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

    protected rowNumber(index: number): number {
        return ((this.currentPage() - 1) * this.pageSize()) + index + 1;
    }

    private handleActionResponse(success: boolean, message: string): void {
        if (success) {
            this.toastService.success(message);
            this.loadCustomers();
            return;
        }

        this.toastService.error(message);
    }

    private applyPagedResult(result: PagedResult<CustomerDto>): void {
        this.customers.set(result.items ?? []);
        this.totalRecords.set(result.totalRecords ?? 0);
        this.currentPage.set(result.pageNumber ?? this.currentPage());
        this.pageSize.set(result.pageSize ?? this.pageSize());
    }
}
