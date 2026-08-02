import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppConstants } from '../../../core/constants/app.constants';

interface StatusConfig {
    text: string;
    cssClass: string;
    icon: string;
}

@Component({
    selector: 'app-status-badge',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './status-badge.component.html',
    styleUrl: './status-badge.component.scss'
})
export class StatusBadgeComponent {

    @Input() status = '';

    readonly AppConstants = AppConstants;

    private readonly statusConfig: Record<string, StatusConfig> = {

        [AppConstants.BOOKING_STATUS.PENDING]: {
            text: 'Pending',
            cssClass: 'bg-warning text-dark',
            icon: '⏳'
        },

        [AppConstants.BOOKING_STATUS.ACCEPTED]: {
            text: 'Accepted',
            cssClass: 'bg-primary',
            icon: '👍'
        },

        [AppConstants.BOOKING_STATUS.IN_PROGRESS]: {
            text: 'In Progress',
            cssClass: 'bg-info text-dark',
            icon: '🛠️'
        },

        [AppConstants.BOOKING_STATUS.COMPLETED]: {
            text: 'Completed',
            cssClass: 'bg-success',
            icon: '✔'
        },

        [AppConstants.BOOKING_STATUS.REJECTED]: {
            text: 'Rejected',
            cssClass: 'bg-danger',
            icon: '✖'
        },

        [AppConstants.PAYMENT_STATUS.PAID]: {
            text: 'Paid',
            cssClass: 'bg-success',
            icon: '💰'
        }
    };

    get config(): StatusConfig {

        return this.statusConfig[this.status] ?? {
            text: this.status,
            cssClass: 'bg-secondary',
            icon: '•'
        };

    }

}