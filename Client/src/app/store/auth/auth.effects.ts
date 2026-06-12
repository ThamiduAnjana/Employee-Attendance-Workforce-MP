import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, exhaustMap, catchError, tap } from 'rxjs/operators';
import { AuthService } from '../../core/service/auth/auth.service';
import { ToastersService } from '../../core/service/toastr/toasters.service';
import { AuthActions } from './auth.actions';

@Injectable()
export class AuthEffects {
  private actions$ = inject(Actions);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastr = inject(ToastersService);

  /**
   * Login Effect
   */
  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      exhaustMap(({ credentials }) =>
        this.authService.login(credentials).pipe(
          map((response) =>
            AuthActions.loginSuccess({
              user: response.user,
              accessToken: response.accessToken,
              refreshToken: response.refreshToken,
            }),
          ),
          catchError((error) =>
            of(
              AuthActions.loginFailure({
                error: error?.error?.error || error.message || 'Login failed',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  /**
   * Login Success - Store tokens and navigate to dashboard
   */
  loginSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess),
        tap(({ user, accessToken, refreshToken }) => {
          // Ensure tokens are stored in localStorage
          if (accessToken && refreshToken) {
            this.authService.storeTokens(accessToken, refreshToken);
          }
          this.toastr.showSuccess(
            `Welcome back, ${user?.firstName || 'User'}!`,
          );
          this.router.navigate(['/dashboard/index']);
        }),
      ),
    { dispatch: false },
  );

  /**
   * Login Failure - Show error
   */
  loginFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginFailure),
        tap(({ error }) => {
          this.toastr.showError(error);
        }),
      ),
    { dispatch: false },
  );

  /**
   * Register Effect
   */
  register$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.register),
      exhaustMap(({ data }) =>
        this.authService.register(data).pipe(
          map((response) =>
            AuthActions.registerSuccess({
              user: response.user,
              accessToken: response.accessToken,
              refreshToken: response.refreshToken,
            }),
          ),
          catchError((error) =>
            of(
              AuthActions.registerFailure({
                error: error.message || 'Registration failed',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  /**
   * Register Success - Store tokens and navigate to dashboard
   */
  registerSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.registerSuccess),
        tap(({ user, accessToken, refreshToken }) => {
          // Ensure tokens are stored in localStorage
          if (accessToken && refreshToken) {
            this.authService.storeTokens(accessToken, refreshToken);
          }
          this.toastr.showSuccess(
            `Welcome, ${user?.firstName || 'User'}! Your account has been created.`,
          );
          this.router.navigate(['/dashboard']);
        }),
      ),
    { dispatch: false },
  );

  /**
   * Logout Effect
   */
  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.logout),
      tap(() => {
        this.authService.logout();
      }),
      map(() => AuthActions.logoutSuccess()),
    ),
  );

  /**
   * Logout Success - Navigate to login
   */
  logoutSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.logoutSuccess),
        tap(() => {
          this.toastr.showInfo('You have been logged out.');
          this.router.navigate(['/signin']);
        }),
      ),
    { dispatch: false },
  );

  /**
   * Forgot Password Effect
   */
  forgotPassword$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.forgotPassword),
      exhaustMap(({ email }) =>
        this.authService.forgotPassword(email).pipe(
          map((response) =>
            AuthActions.forgotPasswordSuccess({ message: response.message }),
          ),
          catchError((error) =>
            of(
              AuthActions.forgotPasswordFailure({
                error: error.message || 'Request failed',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  /**
   * Forgot Password Success
   */
  forgotPasswordSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.forgotPasswordSuccess),
        tap(({ message }) => {
          this.toastr.showSuccess(message);
        }),
      ),
    { dispatch: false },
  );

  /**
   * Reset Password Effect
   */
  resetPassword$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.resetPassword),
      exhaustMap(({ token, password }) =>
        this.authService.resetPassword(token, password).pipe(
          map((response) =>
            AuthActions.resetPasswordSuccess({ message: response.message }),
          ),
          catchError((error) =>
            of(
              AuthActions.resetPasswordFailure({
                error: error.message || 'Reset failed',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  /**
   * Reset Password Success - Navigate to login
   */
  resetPasswordSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.resetPasswordSuccess),
        tap(({ message }) => {
          this.toastr.showSuccess(message);
          this.router.navigate(['/auth/signin']);
        }),
      ),
    { dispatch: false },
  );

  /**
   * Load User from Storage
   */
  loadUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.loadUser),
      map(() => {
        const user = this.authService.getCurrentUser();
        if (user) {
          return AuthActions.loadUserSuccess({ user });
        }
        return AuthActions.loadUserFailure();
      }),
    ),
  );
}
