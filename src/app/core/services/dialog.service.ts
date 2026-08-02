import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { ConfirmDialogModel } from '../models/confirm-dialog.model';

@Injectable({
    providedIn: 'root'
})
export class DialogService {

    constructor(
        private dialog: MatDialog
    ) { }

    confirm(data: ConfirmDialogModel): Observable<boolean> {

        return this.dialog
            .open(ConfirmDialogComponent, {
                width: '420px',
                disableClose: data.disableClose ?? true,
                data
            })
            .afterClosed();
    }
}