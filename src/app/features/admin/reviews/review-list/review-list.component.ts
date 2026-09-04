import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { PagedResult } from '../../../../core/models/api-response.model';
import { ReviewListDto, ReviewListQuery } from '../../../../core/models/review.model';
import { ReviewService } from '../../../../core/services/review.service';
import { ToastService } from '../../../../core/services/toast.service';
import { DataTableComponent } from '../../../../shared/components/data-table/data-table.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';

@Component({
    selector: 'app-review-list',
    standalone: true,
    imports: [
        CommonModule,
        DataTableComponent,
        PaginationComponent
    ],
    templateUrl: './review-list.component.html',
    styleUrl: './review-list.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReviewListComponent implements OnInit {

    protected readonly reviews = signal<ReviewListDto[]>([]);
    protected readonly loading = signal(false);
    protected readonly deletingId = signal<number | null>(null);
    protected readonly search = signal('');
    protected readonly currentPage = signal(1);
    protected readonly pageSize = signal(10);
    protected readonly totalRecords = signal(0);
    protected readonly sortBy = signal('reviewId');
    protected readonly sortDirection = signal<'asc' | 'desc'>('desc');
    protected readonly rating = signal<number | null>(null);
    protected readonly ratingOptions = [5, 4, 3, 2, 1];

    constructor(
        private readonly reviewService: ReviewService,
        private readonly toastService: ToastService,
        private readonly router: Router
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

        this.reviewService.getReviews(query).pipe(
            finalize(() => this.loading.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.applyPagedResult(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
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

    protected viewReview(review: ReviewListDto): void {
        this.router.navigate(['/admin/reviews/details', review.reviewId]);
    }

    protected deleteReview(review: ReviewListDto): void {
        if (this.deletingId()) {
            return;
        }

        if (!confirm(`Delete review ${review.reviewNo || ('#' + review.reviewId)}?`)) {
            return;
        }

        this.deletingId.set(review.reviewId);

        this.reviewService.deleteReview(review.reviewId).pipe(
            finalize(() => this.deletingId.set(null))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);

                    if (this.reviews().length === 1 && this.currentPage() > 1) {
                        this.currentPage.update(page => page - 1);
                    }

                    this.loadReviews();
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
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

}
