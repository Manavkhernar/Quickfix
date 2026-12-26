import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { BookingDetailsDto } from '../../../../core/models/booking.model';
import { BookingService } from '../../../../core/services/booking.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
    selector: 'app-booking-details',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './booking-details.component.html',
    styleUrl: './booking-details.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookingDetailsComponent implements OnInit {

    protected readonly booking = signal<BookingDetailsDto | null>(null);
    protected readonly tabs = [
        { id: 'booking', label: 'Booking Details', icon: 'bi-calendar2-check' },
        { id: 'customer', label: 'Customer', icon: 'bi-person' },
        { id: 'provider', label: 'Provider', icon: 'bi-people' },
        { id: 'location', label: 'Location', icon: 'bi-geo-alt' },
        { id: 'notes', label: 'Notes', icon: 'bi-journal-text' }
    ] as const;
    protected readonly activeTab = signal<string>('booking');
    protected readonly loading = signal(false);

    private bookingId = 0;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly bookingService: BookingService,
        private readonly toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.bookingId = Number(this.route.snapshot.paramMap.get('id'));

        if (!this.bookingId) {
            this.toastService.error('Invalid booking id.');
            this.backToBookings();
            return;
        }

        this.loadBookingDetails();
    }

    protected loadBookingDetails(): void {
        this.loading.set(true);

        this.bookingService.getBookingDetails(this.bookingId).pipe(
            finalize(() => this.loading.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.booking.set(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
    }

    protected onTabKeydown(event: KeyboardEvent, index: number): void {
        let next: number;
        switch (event.key) {
            case 'ArrowRight': next = (index + 1) % this.tabs.length; break;
            case 'ArrowLeft': next = (index + this.tabs.length - 1) % this.tabs.length; break;
            case 'Home': next = 0; break;
            case 'End': next = this.tabs.length - 1; break;
            default: return;
        }
        event.preventDefault();
        this.activeTab.set(this.tabs[next].id);
        const buttons = (event.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
        buttons?.[next]?.focus();
    }

    protected backToBookings(): void {
        this.router.navigate(['/admin/bookings']);
    }

    protected statusBadgeClass(status: string): string {
        switch (status) {
            case 'Pending':
                return 'bg-warning text-dark';
            case 'Accepted':
                return 'bg-primary';
            case 'Rejected':
                return 'bg-danger';
            case 'InProgress':
                return 'bg-info text-dark';
            case 'Completed':
                return 'bg-success';
            default:
                return 'bg-secondary';
        }
    }
}
