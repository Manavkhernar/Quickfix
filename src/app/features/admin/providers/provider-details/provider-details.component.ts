import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { ProviderDto } from '../../../../core/models/provider.model';
import { ProviderService } from '../../../../core/services/provider.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
    selector: 'app-provider-details',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './provider-details.component.html',
    styleUrl: './provider-details.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProviderDetailsComponent implements OnInit {

    protected readonly provider = signal<ProviderDto | null>(null);
    protected readonly loading = signal(false);
    protected readonly actionLoading = signal(false);

    private providerId = 0;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly providerService: ProviderService,
        private readonly toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.providerId = Number(this.route.snapshot.paramMap.get('id'));

        if (!this.providerId) {
            this.toastService.error('Invalid provider id.');
            this.backToProviders();
            return;
        }

        this.loadProviderDetails();
    }

    protected loadProviderDetails(): void {
        this.loading.set(true);

        this.providerService.getProviderDetails(this.providerId).subscribe({
            next: (response) => {
                if (response.success) {
                    this.provider.set(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load provider details.'
                );
            },
            complete: () => {
                this.loading.set(false);
            }
        });
    }

    protected approveProvider(): void {
        const provider = this.provider();

        if (!provider || !confirm(`Approve provider "${provider.fullName}"?`)) {
            return;
        }

        this.actionLoading.set(true);

        this.providerService.approveProvider(provider.userId).subscribe({
            next: (response) => this.handleActionResponse(response.success, response.message),
            error: (error) => {
                this.toastService.error(error.error?.message || 'Unable to approve provider.');
            },
            complete: () => {
                this.actionLoading.set(false);
            }
        });
    }

    protected rejectProvider(): void {
        const provider = this.provider();

        if (!provider || !confirm(`Reject provider "${provider.fullName}"?`)) {
            return;
        }

        this.actionLoading.set(true);

        this.providerService.rejectProvider(provider.userId).subscribe({
            next: (response) => this.handleActionResponse(response.success, response.message),
            error: (error) => {
                this.toastService.error(error.error?.message || 'Unable to reject provider.');
            },
            complete: () => {
                this.actionLoading.set(false);
            }
        });
    }

    protected backToProviders(): void {
        this.router.navigate(['/admin/providers']);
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

    protected serviceName(provider: ProviderDto): string {
        return provider.serviceName || '-';
    }

    private handleActionResponse(success: boolean, message: string): void {
        if (success) {
            this.toastService.success(message);
            this.backToProviders();
            return;
        }

        this.toastService.error(message);
    }
}
