import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { finalize } from 'rxjs';

import { ReviewListDto } from '../../../core/models/review.model';
import { ReviewService } from '../../../core/services/review.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
    selector: 'app-customer-reviews',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './customer-reviews.component.html',
    styleUrl: './customer-reviews.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerReviewsComponent implements OnInit {

    protected readonly reviews = signal<ReviewListDto[]>([]);
    protected readonly loading = signal(false);
    protected readonly ratingOptions = [1, 2, 3, 4, 5];

    constructor(
        private readonly reviewService: ReviewService,
        private readonly toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.loadReviews();
    }

    protected loadReviews(): void {
        this.loading.set(true);

        this.reviewService.getMyReviews().pipe(
            finalize(() => this.loading.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.reviews.set(response.data ?? []);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
    }

    protected ratingLabel(rating: number): string {
        switch (rating) {
            case 1:
                return 'Poor';
            case 2:
                return 'Fair';
            case 3:
                return 'Good';
            case 4:
                return 'Very Good';
            case 5:
                return 'Excellent';
            default:
                return 'Rating';
        }
    }
}
