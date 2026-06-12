import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ToastersService } from '../../service/toastr/toasters.service';

export interface ApiError {
  message: string;
  code: string;
  details?: Record<string, string[]>;
}

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private toastr: ToastersService) {}

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        const errorMessage = this.getErrorMessage(error);

        // Don't show toast for 401 errors (handled by auth interceptor)
        if (error.status !== 401) {
          this.showError(error.status, errorMessage);
        }

        return throwError(() => ({
          status: error.status,
          message: errorMessage,
          details: error.error?.details,
        }));
      })
    );
  }

  private getErrorMessage(error: HttpErrorResponse): string {
    // Handle different error scenarios
    if (error.status === 0) {
      return 'Unable to connect to server. Please check your internet connection.';
    }

    if (error.error?.message) {
      return error.error.message;
    }

    switch (error.status) {
      case 400:
        return 'Bad request. Please check your input.';
      case 403:
        return 'Access denied. You do not have permission to perform this action.';
      case 404:
        return 'Resource not found.';
      case 409:
        return 'Conflict. The resource already exists.';
      case 422:
        return 'Validation error. Please check your input.';
      case 429:
        return 'Too many requests. Please try again later.';
      case 500:
        return 'Internal server error. Please try again later.';
      case 502:
        return 'Bad gateway. Server is temporarily unavailable.';
      case 503:
        return 'Service unavailable. Please try again later.';
      default:
        return 'An unexpected error occurred.';
    }
  }

  private showError(status: number, message: string): void {
    const title = this.getErrorTitle(status);
    this.toastr.showError(message, title);
  }

  private getErrorTitle(status: number): string {
    if (status >= 500) {
      return 'Server Error';
    }
    if (status >= 400) {
      return 'Request Error';
    }
    return 'Error';
  }
}
