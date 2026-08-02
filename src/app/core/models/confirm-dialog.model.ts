export interface ConfirmDialogModel {
    title: string;
    message: string;
    confirmButtonText?: string;
    cancelButtonText?: string;
    confirmButtonColor?: 'primary' | 'accent' | 'warn';
    icon?: string;
    disableClose?: boolean;
}