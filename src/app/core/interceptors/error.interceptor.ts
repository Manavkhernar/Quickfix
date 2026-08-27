import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, throwError } from 'rxjs';
import { HttpStatus } from '../constants/http-status.constants';
import { SKIP_ERROR_TOAST } from '../constants/http-context.tokens';
export const errorInterceptor: HttpInterceptorFn = (req, next) => {

    const toastr = inject(ToastrService);

    return next(req).pipe(

        catchError((error: HttpErrorResponse) => {

            let message = 'Something went wrong. Please try again.';

            switch (error.status) {

                case HttpStatus.BAD_REQUEST:
                    message = error.error?.message || 'Bad Request';
                    break;

                case HttpStatus.UNAUTHORIZED:
                    message = 'Unauthorized. Please login again.';
                    break;

                case HttpStatus.FORBIDDEN:
                    message = 'You are not authorized to access this resource.';
                    break;

                case HttpStatus.NOT_FOUND:
                    message = 'Requested resource not found.';
                    break;

                case HttpStatus.INTERNAL_SERVER_ERROR:
                    message = 'Internal server error.';
                    break;

                default:
                    message = error.error?.message || message;
                    break;
            }

            if (!req.context.get(SKIP_ERROR_TOAST)) {
                toastr.error(message, 'Error');
            }

            return throwError(() => error);

        })

    );
};
