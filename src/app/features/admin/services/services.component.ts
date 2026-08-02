import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { PagedResult } from '../../../core/models/api-response.model';
import { ServiceDto, ServiceListDto, ServiceListQuery } from '../../../core/models/service.model';
import { ServiceService } from '../../../core/services/service.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
    selector: 'app-services',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        DataTableComponent,
        PaginationComponent
    ],
    templateUrl: './services.component.html',
    styleUrl: './services.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ServicesComponent implements OnInit {

    private readonly fb = inject(FormBuilder);

    protected readonly services = signal<ServiceListDto[]>([]);
    protected readonly loading = signal(false);
    protected readonly saving = signal(false);
    protected readonly editingServiceId = signal<number | null>(null);
    protected readonly showForm = signal(false);
    protected readonly searchText = signal('');
    protected readonly isActiveFilter = signal<boolean | null>(null);
    protected readonly currentPage = signal(1);
    protected readonly pageSize = signal(10);
    protected readonly totalRecords = signal(0);
    protected readonly sortBy = signal('serviceId');
    protected readonly isDescending = signal(false);

    protected readonly serviceForm = this.fb.group({
        serviceId: [0],
        serviceName: ['', [Validators.required]],
        category: ['', [Validators.required]],
        basePrice: [0, [Validators.required, Validators.min(0)]],
        description: [''],
        isActive: [true]
    });

    constructor(
        private readonly serviceService: ServiceService,
        private readonly toastService: ToastService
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
            isDescending: this.isDescending(),
            isActive: this.isActiveFilter()
        };

        this.serviceService.getAdminServices(query).subscribe({
            next: (response) => {
                if (response.success) {
                    this.applyPagedResult(response.data);
                }
                else {
                    this.toastService.error(response.message);
                }
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load services.'
                );
            },
            complete: () => {
                this.loading.set(false);
            }
        });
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

    protected onSearchInput(event: Event): void {
        this.searchText.set((event.target as HTMLInputElement).value);
    }

    protected onFilterChange(event: Event): void {
        const value = (event.target as HTMLSelectElement).value;
        this.isActiveFilter.set(value === '' ? null : value === 'true');
        this.currentPage.set(1);
        this.loadServices();
    }

    protected changeSort(column: string): void {
        if (this.sortBy() === column) {
            this.isDescending.update(value => !value);
        }
        else {
            this.sortBy.set(column);
            this.isDescending.set(false);
        }

        this.currentPage.set(1);
        this.loadServices();
    }

    protected sortIcon(column: string): string {
        if (this.sortBy() !== column) {
            return 'bi bi-arrow-down-up';
        }

        return this.isDescending() ? 'bi bi-sort-down' : 'bi bi-sort-up';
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

    protected openCreateForm(): void {
        this.editingServiceId.set(null);
        this.showForm.set(true);
        this.serviceForm.reset({
            serviceId: 0,
            serviceName: '',
            category: '',
            basePrice: 0,
            description: '',
            isActive: true
        });
    }

    protected editService(service: ServiceListDto): void {
        this.editingServiceId.set(service.serviceId);
        this.showForm.set(true);
        this.serviceForm.reset({
            serviceId: service.serviceId,
            serviceName: service.serviceName,
            category: service.category,
            basePrice: service.basePrice,
            description: service.description ?? '',
            isActive: service.isActive
        });
    }

    protected cancelForm(): void {
        this.showForm.set(false);
        this.editingServiceId.set(null);
        this.serviceForm.reset();
    }

    protected get formTitle(): string {
        return this.editingServiceId() ? 'Edit Service Form' : 'Service Form';
    }

    protected saveService(): void {
        if (this.serviceForm.invalid) {
            this.serviceForm.markAllAsTouched();
            return;
        }

        const raw = this.serviceForm.getRawValue();
        const model: ServiceDto = {
            serviceId: raw.serviceId ?? 0,
            serviceName: raw.serviceName?.trim() ?? '',
            category: raw.category?.trim() ?? '',
            basePrice: Number(raw.basePrice ?? 0),
            description: raw.description?.trim() || null,
            isActive: Boolean(raw.isActive)
        };

        this.saving.set(true);

        const request = this.editingServiceId()
            ? this.serviceService.updateService(model)
            : this.serviceService.createService(model);

        request.subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.cancelForm();
                    this.loadServices();
                }
                else {
                    this.toastService.error(response.message);
                }
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to save service.'
                );
            },
            complete: () => {
                this.saving.set(false);
            }
        });
    }

    protected deleteService(service: ServiceListDto): void {
        if (!confirm(`Delete service "${service.serviceName}"?`)) {
            return;
        }

        this.serviceService.deleteService(service.serviceId).subscribe({
            next: (response) => this.handleActionResponse(response.success, response.message),
            error: (error) => this.toastService.error(error.error?.message || 'Unable to delete service.')
        });
    }

    protected toggleStatus(service: ServiceListDto): void {
        const request = service.isActive
            ? this.serviceService.deactivateService(service.serviceId)
            : this.serviceService.activateService(service.serviceId);

        request.subscribe({
            next: (response) => this.handleActionResponse(response.success, response.message),
            error: (error) => this.toastService.error(error.error?.message || 'Unable to update service status.')
        });
    }

    private handleActionResponse(success: boolean, message: string): void {
        if (success) {
            this.toastService.success(message);
            this.loadServices();
            return;
        }

        this.toastService.error(message);
    }

    private applyPagedResult(result: PagedResult<ServiceListDto>): void {
        this.services.set(result.items ?? []);
        this.totalRecords.set(result.totalRecords ?? 0);
        this.currentPage.set(result.pageNumber ?? this.currentPage());
        this.pageSize.set(result.pageSize ?? this.pageSize());
    }
}
