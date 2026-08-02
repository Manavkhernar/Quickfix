import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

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

        this.bookingService.getBookingDetails(this.bookingId).subscribe({
            next: (response) => {
                if (response.success) {
                    this.booking.set(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load booking details.'
                );
            },
            complete: () => {
                this.loading.set(false);
            }
        });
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
