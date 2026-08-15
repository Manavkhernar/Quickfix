import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';

import { PagedResult } from '../../../core/models/api-response.model';
import { ProviderReviewsReceivedDto, ReviewListDto, ReviewListQuery } from '../../../core/models/review.model';
import { ReviewService } from '../../../core/services/review.service';
import { ToastService } from '../../../core/services/toast.service';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

interface ReviewSummaryCard {
    title: string;
    value: string;
    icon: string;
    colorClass: string;
}

@Component({
    selector: 'app-provider-reviews',
    standalone: true,
    imports: [
        CommonModule,
        DataTableComponent,
        PaginationComponent
    ],
    templateUrl: './provider-reviews.component.html',
    styleUrl: './provider-reviews.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProviderReviewsComponent implements OnInit {

    protected readonly cards = signal<ReviewSummaryCard[]>([]);
    protected readonly reviews = signal<ReviewListDto[]>([]);
    protected readonly loading = signal(false);
    protected readonly search = signal('');
    protected readonly currentPage = signal(1);
    protected readonly pageSize = signal(10);
    protected readonly totalRecords = signal(0);
    protected readonly sortBy = signal('ReviewDate');
    protected readonly sortDirection = signal<'asc' | 'desc'>('desc');
    protected readonly rating = signal<number | null>(null);
    protected readonly ratingOptions = [5, 4, 3, 2, 1];

    constructor(
        private readonly reviewService: ReviewService,
        private readonly toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.loadReviews();
    }

    protected loadReviews(): void {
        this.loading.set(true);

        const query: ReviewListQuery = {
            pageNumber: this.currentPage(),
            pageSize: this.pageSize(),
            search: this.search(),
            sortBy: this.sortBy(),
            isDescending: this.sortDirection() === 'desc',
            rating: this.rating()
        };

        this.reviewService.getReceivedReviews(query).subscribe({
            next: (response) => {
                if (response.success) {
                    this.cards.set(this.buildCards(response.data));
                    this.applyPagedResult(response.data.reviews);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load reviews.'
                );
            },
            complete: () => {
                this.loading.set(false);
            }
        });
    }

    protected onSearchInput(event: Event): void {
        this.search.set((event.target as HTMLInputElement).value);
    }

    protected onSearch(): void {
        this.currentPage.set(1);
        this.loadReviews();
    }

    protected onSearchKeydown(event: KeyboardEvent): void {
        if (event.key === 'Enter') {
            event.preventDefault();
            this.onSearch();
        }
    }

    protected clearSearch(): void {
        this.search.set('');
        this.currentPage.set(1);
        this.loadReviews();
    }

    protected onRatingChange(event: Event): void {
        const value = Number((event.target as HTMLSelectElement).value);
        this.rating.set(value || null);
        this.currentPage.set(1);
        this.loadReviews();
    }

    protected changeSort(column: string): void {
        if (this.sortBy() === column) {
            this.sortDirection.update(value => value === 'asc' ? 'desc' : 'asc');
        }
        else {
            this.sortBy.set(column);
            this.sortDirection.set('asc');
        }

        this.currentPage.set(1);
        this.loadReviews();
    }

    protected sortIcon(column: string): string {
        if (this.sortBy() !== column) {
            return 'bi bi-arrow-down-up';
        }

        return this.sortDirection() === 'desc' ? 'bi bi-sort-down' : 'bi bi-sort-up';
    }

    protected onPageChange(page: number): void {
        this.currentPage.set(page);
        this.loadReviews();
    }

    protected onPageSizeChange(size: number): void {
        this.pageSize.set(size);
        this.currentPage.set(1);
        this.loadReviews();
    }

    protected rowNumber(index: number): number {
        return ((this.currentPage() - 1) * this.pageSize()) + index + 1;
    }

    protected ratingText(rating: number): string {
        return `${rating}/5`;
    }

    private applyPagedResult(result: PagedResult<ReviewListDto>): void {
        this.reviews.set(result.items ?? []);
        this.totalRecords.set(result.totalRecords ?? 0);
        this.currentPage.set(result.pageNumber ?? this.currentPage());
        this.pageSize.set(result.pageSize ?? this.pageSize());
    }

    private buildCards(summary: ProviderReviewsReceivedDto): ReviewSummaryCard[] {
        return [
            {
                title: 'Total Reviews',
                value: this.formatNumber(summary.totalReviews),
                icon: 'bi bi-chat-square-text',
                colorClass: 'total'
            },
            {
                title: 'Average Rating',
                value: `${(summary.averageRating ?? 0).toFixed(1)} / 5`,
                icon: 'bi bi-star-fill',
                colorClass: 'average'
            },
            {
                title: '5 Star',
                value: this.formatNumber(summary.fiveStarCount),
                icon: 'bi bi-stars',
                colorClass: 'five'
            },
            {
                title: '4 Star',
                value: this.formatNumber(summary.fourStarCount),
                icon: 'bi bi-star',
                colorClass: 'four'
            },
            {
                title: '3 Star',
                value: this.formatNumber(summary.threeStarCount),
                icon: 'bi bi-star-half',
                colorClass: 'three'
            },
            {
                title: '2 Star',
                value: this.formatNumber(summary.twoStarCount),
                icon: 'bi bi-star',
                colorClass: 'two'
            },
            {
                title: '1 Star',
                value: this.formatNumber(summary.oneStarCount),
                icon: 'bi bi-star',
                colorClass: 'one'
            }
        ];
    }

    private formatNumber(value: number): string {
        return new Intl.NumberFormat('en-IN').format(value ?? 0);
    }
}
