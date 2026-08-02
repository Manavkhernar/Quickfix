import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

import { LoaderComponent } from '../loader/loader.component';
import { EmptyStateComponent } from '../empty-state/empty-state.component';

@Component({
    selector: 'app-data-table',
    standalone: true,
    imports: [
        CommonModule,
        LoaderComponent,
        EmptyStateComponent
    ],
    templateUrl: './data-table.component.html',
    styleUrl: './data-table.component.scss'
})
export class DataTableComponent {

    @Input() loading = false;

    @Input() hasData = true;

    @Input() emptyTitle = 'No Data Found';

    @Input() emptyMessage = 'There are no records available.';

}