export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    errors?: string[];
}

export interface PagedResult<T> {
    items: T[];
    totalRecords: number;
    pageNumber: number;
    pageSize: number;
    totalPages: number;
}

export interface PaginationParams {
    pageNumber: number;
    pageSize: number;
    search?: string;
    sortBy?: string;
    isDescending?: boolean;
}
