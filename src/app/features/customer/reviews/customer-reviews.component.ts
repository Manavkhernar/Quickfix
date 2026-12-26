import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, signal } from '@angular/core';
import { finalize } from 'rxjs';

import { ReviewListDto } from '../../../core/models/review.model';
import { ReviewService } from '../../../core/services/review.service';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
    selector: 'app-customer-reviews',
    standalone: true,
    imports: [CommonModule, PaginationComponent],
    templateUrl: './customer-reviews.component.html',
    styleUrl: './customer-reviews.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerReviewsComponent implements OnInit {

    protected readonly reviews = signal<ReviewListDto[]>([]);
    protected readonly currentPage = signal(1);
    protected readonly pageSize = signal(10);
    protected readonly visibleReviews = computed(() => {
        const start = (this.currentPage() - 1) * this.pageSize();
        return this.reviews().slice(start, start + this.pageSize());
    });
    protected readonly summaryCards = computed(() => {
        const reviews = this.reviews();
        const total = reviews.length;
        const fiveStar = reviews.filter(review => review.rating === 5).length;
        const average = total ? reviews.reduce((sum, review) => sum + review.rating, 0) / total : 0;
        return [
            { title: 'Average Rating', value: average.toFixed(1), icon: 'bi-star', tone: 'rating' },
            { title: 'Total Reviews', value: total, icon: 'bi-chat-square-text', tone: 'total' },
            { title: '5-Star Reviews', value: fiveStar, icon: 'bi-hand-thumbs-up', tone: 'five-star' },
            { title: 'Other Ratings', value: total - fiveStar, icon: 'bi-star', tone: 'other' }
        ];
    });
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
                    this.currentPage.update(page => Math.min(page, Math.max(1, Math.ceil(this.reviews().length / this.pageSize()))));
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
