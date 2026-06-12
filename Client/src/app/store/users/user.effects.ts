import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, exhaustMap, catchError, withLatestFrom, tap, debounceTime } from 'rxjs/operators';
import { ApiService } from '../../core/service/api/api.service';
import { API_ENDPOINTS } from '../../core/service/api/endpoints';
import { ToastersService } from '../../core/service/toastr/toasters.service';
import { UserMapperService } from '../../core/service/users/user-mapper.service';
import { UserActions } from './user.actions';
import { LocalUser } from './local-user.model';
import { selectUserFilters } from './user.selectors';

@Injectable()
export class UserEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private api = inject(ApiService);
  private toastr = inject(ToastersService);
  private mapper = inject(UserMapperService);

  /**
   * Load Users
   */
  loadUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserActions.loadUsers),
      withLatestFrom(this.store.select(selectUserFilters)),
      exhaustMap(([action, filters]) => {
        const params = {
          search: filters.search || '',
          take: action.limit ?? 100,
        };

        return this.api
          .getWithParams<LocalUser[]>(API_ENDPOINTS.USER.LIST, params)
          .pipe(
            map((localUsers) =>
              UserActions.loadUsersSuccess({
                users: this.mapper.toUsers(localUsers),
                total: localUsers.length,
              })
            ),
            catchError((error) =>
              of(UserActions.loadUsersFailure({ error: error.message }))
            )
          );
      })
    )
  );

  /**
   * Load Single User
   */
  loadUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserActions.loadUser),
      exhaustMap(({ id }) =>
        this.api.get<LocalUser>(API_ENDPOINTS.USER.DETAIL(id)).pipe(
          map((localUser) =>
            UserActions.loadUserSuccess({
              user: this.mapper.toUser(localUser),
            })
          ),
          catchError((error) =>
            of(UserActions.loadUserFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Create User
   */
  createUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserActions.createUser),
      exhaustMap(({ user }) => {
        const request = this.mapper.toCreateRequest(user);
        return this.api.post<LocalUser>(API_ENDPOINTS.USER.CREATE, request).pipe(
          map((localUser) =>
            UserActions.createUserSuccess({
              user: this.mapper.toUser(localUser),
            })
          ),
          catchError((error) =>
            of(UserActions.createUserFailure({ error: error.message }))
          )
        );
      })
    )
  );

  /**
   * Create User Success
   */
  createUserSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(UserActions.createUserSuccess),
        tap(({ user }) => {
          this.toastr.showSuccess(`User "${user.username}" created successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Update User
   */
  updateUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserActions.updateUser),
      exhaustMap(({ id, changes }) => {
        const request = this.mapper.toUpdateRequest(changes);
        return this.api.put<LocalUser>(API_ENDPOINTS.USER.UPDATE(id), request).pipe(
          map((localUser) =>
            UserActions.updateUserSuccess({
              user: this.mapper.toUser(localUser),
            })
          ),
          catchError((error) =>
            of(UserActions.updateUserFailure({ error: error.message }))
          )
        );
      })
    )
  );

  /**
   * Update User Success
   */
  updateUserSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(UserActions.updateUserSuccess),
        tap(({ user }) => {
          this.toastr.showSuccess(`User "${user.username}" updated successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Delete User
   */
  deleteUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserActions.deleteUser),
      exhaustMap(({ id }) =>
        this.api.delete(API_ENDPOINTS.USER.DELETE(id)).pipe(
          map(() => UserActions.deleteUserSuccess({ id })),
          catchError((error) =>
            of(UserActions.deleteUserFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Delete User Success
   */
  deleteUserSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(UserActions.deleteUserSuccess),
        tap(() => {
          this.toastr.showSuccess('User deleted successfully.');
        })
      ),
    { dispatch: false }
  );

  /**
   * Search Users (with debounce)
   */
  searchUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserActions.searchUsers),
      debounceTime(300),
      exhaustMap(({ query }) =>
        this.api
          .getWithParams<LocalUser[]>(API_ENDPOINTS.USER.LIST, {
            search: query,
            take: 10,
          })
          .pipe(
            map((localUsers) =>
              UserActions.searchUsersSuccess({
                users: this.mapper.toUsers(localUsers),
              })
            ),
            catchError(() => of(UserActions.searchUsersSuccess({ users: [] })))
          )
      )
    )
  );

  /**
   * Reload on Filter Change
   */
  reloadOnChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserActions.setFilters, UserActions.clearFilters),
      map(() => UserActions.loadUsers({}))
    )
  );

  /**
   * Show Error Toast
   */
  showError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          UserActions.loadUsersFailure,
          UserActions.loadUserFailure,
          UserActions.createUserFailure,
          UserActions.updateUserFailure,
          UserActions.deleteUserFailure
        ),
        tap(({ error }) => {
          this.toastr.showError(error);
        })
      ),
    { dispatch: false }
  );
}
