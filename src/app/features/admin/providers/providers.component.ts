import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import { PendingProvidersComponent } from './pending-providers/pending-providers.component';
import { VerifiedProvidersComponent } from './verified-providers/verified-providers.component';

type ProviderTab = 'pending' | 'verified';

@Component({
    selector: 'app-providers',
    standalone: true,
    imports: [
        CommonModule,
        PendingProvidersComponent,
        VerifiedProvidersComponent
    ],
    templateUrl: './providers.component.html',
    styleUrl: './providers.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProvidersComponent {

    protected readonly activeTab = signal<ProviderTab>('pending');

    protected selectTab(tab: ProviderTab): void {
        this.activeTab.set(tab);
    }
}
