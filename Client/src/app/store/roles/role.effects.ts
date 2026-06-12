import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, exhaustMap, catchError, tap } from 'rxjs/operators';
import { ApiService } from '../../core/service/api/api.service';
import { API_ENDPOINTS } from '../../core/service/api/endpoints';
import { ToastersService } from '../../core/service/toastr/toasters.service';
import { RoleActions } from './role.actions';
import { LocalRole, Role } from './role.model';

@Injectable()
export class RoleEffects {
  private actions$ = inject(Actions);
  private api = inject(ApiService);
  private toastr = inject(ToastersService);

  /**
   * Load Roles
   */
  loadRoles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RoleActions.loadRoles),
      exhaustMap((action) => {
        const params = { take: action.limit ?? 100 };

        return this.api
          .getWithParams<LocalRole[]>(API_ENDPOINTS.ROLE.LIST, params)
          .pipe(
            map((localRoles) =>
              RoleActions.loadRolesSuccess({
                roles: localRoles.map((r) => this.toRole(r)),
              })
            ),
            catchError((error) =>
              of(RoleActions.loadRolesFailure({ error: error.message }))
            )
          );
      })
    )
  );

  /**
   * Load Single Role
   */
  loadRole$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RoleActions.loadRole),
      exhaustMap(({ id }) =>
        this.api.get<LocalRole>(API_ENDPOINTS.ROLE.DETAIL(id)).pipe(
          map((localRole) =>
            RoleActions.loadRoleSuccess({
              role: this.toRole(localRole),
            })
          ),
          catchError((error) =>
            of(RoleActions.loadRoleFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Show Error Toast
   */
  showError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(RoleActions.loadRolesFailure, RoleActions.loadRoleFailure),
        tap(({ error }) => {
          this.toastr.showError(error);
        })
      ),
    { dispatch: false }
  );

  /**
   * Map LocalRole to Role
   */
  private toRole(localRole: LocalRole): Role {
    return {
      id: localRole.serverId.toString(),
      publicId: localRole.publicId,
      roleName: localRole.roleName,
      userCount: localRole.userCount,
    };
  }
}
