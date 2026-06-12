import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AuthState } from './auth.reducer';

/**
 * Auth Feature Selector
 */
export const selectAuthState = createFeatureSelector<AuthState>('auth');

/**
 * Auth Selectors
 */
export const selectCurrentUser = createSelector(
  selectAuthState,
  (state) => state.user
);

export const selectIsAuthenticated = createSelector(
  selectAuthState,
  (state) => state.isAuthenticated
);

export const selectAuthLoading = createSelector(
  selectAuthState,
  (state) => state.isLoading
);

export const selectAuthError = createSelector(
  selectAuthState,
  (state) => state.error
);

export const selectAuthMessage = createSelector(
  selectAuthState,
  (state) => state.message
);

export const selectAccessToken = createSelector(
  selectAuthState,
  (state) => state.accessToken
);

export const selectRefreshToken = createSelector(
  selectAuthState,
  (state) => state.refreshToken
);

export const selectUserRole = createSelector(
  selectCurrentUser,
  (user) => user?.role ?? null
);

export const selectUserPermissions = createSelector(
  selectCurrentUser,
  (user) => user?.permissions ?? []
);

export const selectHasPermission = (permission: string) =>
  createSelector(selectUserPermissions, (permissions) =>
    permissions.includes(permission)
  );

export const selectHasRole = (role: string) =>
  createSelector(selectUserRole, (userRole) => userRole === role);
