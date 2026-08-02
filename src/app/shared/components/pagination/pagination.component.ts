import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
    selector: 'app-pagination',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './pagination.component.html',
    styleUrl: './pagination.component.scss'
})
export class PaginationComponent {

    @Input() currentPage = 1;

    @Input() pageSize = 10;

    @Input() totalRecords = 0;

    @Input() pageSizeOptions: number[] = [10, 25, 50, 100, 200, 500];

    @Output() pageChange = new EventEmitter<number>();

    @Output() pageSizeChange = new EventEmitter<number>();

    get totalPages(): number {
        return Math.ceil(this.totalRecords / this.pageSize);
    }

    get pages(): number[] {
        return Array.from(
            { length: this.totalPages },
            (_, index) => index + 1
        );
    }

    get startRecord(): number {

        if (this.totalRecords === 0) {
            return 0;
        }

        return ((this.currentPage - 1) * this.pageSize) + 1;
    }

    get endRecord(): number {

        return Math.min(
            this.currentPage * this.pageSize,
            this.totalRecords
        );

    }

    changePage(page: number): void {

        if (
            page < 1 ||
            page > this.totalPages ||
            page === this.currentPage
        ) {
            return;
        }

        this.currentPage = page;

        this.pageChange.emit(page);

    }

    onPageSizeChange(event: Event): void {

        const pageSize = Number(
            (event.target as HTMLSelectElement).value
        );

        this.pageSize = pageSize;

        this.currentPage = 1;

        this.pageSizeChange.emit(pageSize);

    }

}