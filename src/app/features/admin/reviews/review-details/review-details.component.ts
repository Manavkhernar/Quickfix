import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { ReviewDetailsDto } from '../../../../core/models/review.model';
import { ReviewService } from '../../../../core/services/review.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
    selector: 'app-review-details',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './review-details.component.html',
    styleUrl: './review-details.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReviewDetailsComponent implements OnInit {

    protected readonly review = signal<ReviewDetailsDto | null>(null);
    protected readonly loading = signal(false);

    private reviewId = 0;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly reviewService: ReviewService,
        private readonly toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.reviewId = Number(this.route.snapshot.paramMap.get('id'));

        if (!this.reviewId) {
            this.toastService.error('Invalid review id.');
            this.backToReviews();
            return;
        }

        this.loadReviewDetails();
    }

    protected loadReviewDetails(): void {
        this.loading.set(true);

        this.reviewService.getReviewDetails(this.reviewId).subscribe({
            next: (response) => {
                if (response.success) {
                    this.review.set(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load review details.'
                );
            },
            complete: () => {
                this.loading.set(false);
            }
        });
    }

    protected backToReviews(): void {
        this.router.navigate(['/admin/reviews']);
    }

    protected ratingText(rating: number): string {
        return `${rating}/5`;
    }
}
