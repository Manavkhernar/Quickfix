import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoaderService } from '../services/loader.service';
import { SKIP_LOADER } from '../constants/http-context.tokens';

export const loaderInterceptor: HttpInterceptorFn = (req, next) => {

    const spinner = inject(LoaderService);
    const skiploader = req.context.get(SKIP_LOADER);
    if (!skiploader) {
        spinner.show();
    }
    return next(req).pipe(
        finalize(() => {
            if (!skiploader) {
                spinner.hide();
            }
        })
    );
};