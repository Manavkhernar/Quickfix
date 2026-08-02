import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-empty-state',
    standalone: true,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule
    ],
    templateUrl: './empty-state.component.html',
    styleUrl: './empty-state.component.scss'
})
export class EmptyStateComponent {

    @Input() title = 'No Data Found';

    @Input() message = 'No records are available.';

    @Input() icon = 'inbox';

    @Input() buttonText = 'Refresh';

    @Input() showButton = false;

    @Output() action = new EventEmitter<void>();

    onAction(): void {
        this.action.emit();
    }
}