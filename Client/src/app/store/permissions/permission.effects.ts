import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, exhaustMap, catchError, tap } from 'rxjs/operators';
import { ApiService } from '../../core/service/api/api.service';
import { API_ENDPOINTS } from '../../core/service/api/endpoints';
import { ToastersService } from '../../core/service/toastr/toasters.service';
import { PermissionActions } from './permission.actions';
import {
  LocalPermission,
  Permission,
  LocalRoleWithPermissions,
  RoleWithPermissions,
  LocalRolePermission,
  RolePermission,
} from './permission.model';

@Injectable()
export class PermissionEffects {
  private actions$ = inject(Actions);
  private api = inject(ApiService);
  private toastr = inject(ToastersService);

  /**
   * Load All Permissions
   */
  loadPermissions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionActions.loadPermissions),
      exhaustMap(() =>
        this.api.get<LocalPermission[]>(API_ENDPOINTS.PERMISSION.LIST).pipe(
          map((localPermissions) =>
            PermissionActions.loadPermissionsSuccess({
              permissions: localPermissions.map((p) => this.toPermission(p)),
            })
          ),
          catchError((error) =>
            of(PermissionActions.loadPermissionsFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Load Roles with Permissions
   */
  loadRolesWithPermissions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionActions.loadRolesWithPermissions),
      exhaustMap((action) => {
        const params = action.search ? { search: action.search } : {};
        return this.api
          .getWithParams<LocalRoleWithPermissions[]>(
            API_ENDPOINTS.ROLE_PERMISSION.LIST,
            params
          )
          .pipe(
            map((localRoles) =>
              PermissionActions.loadRolesWithPermissionsSuccess({
                roles: localRoles.map((r) => this.toRoleWithPermissions(r)),
              })
            ),
            catchError((error) =>
              of(
                PermissionActions.loadRolesWithPermissionsFailure({
                  error: error.message,
                })
              )
            )
          );
      })
    )
  );

  /**
   * Load Single Role Permissions
   */
  loadRolePermissions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionActions.loadRolePermissions),
      exhaustMap(({ roleId }) =>
        this.api
          .get<LocalRolePermission>(API_ENDPOINTS.ROLE_PERMISSION.DETAIL(roleId))
          .pipe(
            map((localRolePermission) =>
              PermissionActions.loadRolePermissionsSuccess({
                rolePermission: this.toRolePermission(localRolePermission),
              })
            ),
            catchError((error) =>
              of(
                PermissionActions.loadRolePermissionsFailure({
                  error: error.message,
                })
              )
            )
          )
      )
    )
  );

  /**
   * Create Role
   */
  createRole$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionActions.createRole),
      exhaustMap(({ request }) =>
        this.api
          .post<LocalRoleWithPermissions>(
            API_ENDPOINTS.ROLE_PERMISSION.CREATE,
            request
          )
          .pipe(
            map((localRole) =>
              PermissionActions.createRoleSuccess({
                role: this.toRoleWithPermissions(localRole),
              })
            ),
            catchError((error) =>
              of(PermissionActions.createRoleFailure({ error: error.message }))
            )
          )
      )
    )
  );

  /**
   * Update Role
   */
  updateRole$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionActions.updateRole),
      exhaustMap(({ id, request }) =>
        this.api
          .put<LocalRoleWithPermissions>(
            API_ENDPOINTS.ROLE_PERMISSION.UPDATE(id),
            request
          )
          .pipe(
            map((localRole) =>
              PermissionActions.updateRoleSuccess({
                role: this.toRoleWithPermissions(localRole),
              })
            ),
            catchError((error) =>
              of(PermissionActions.updateRoleFailure({ error: error.message }))
            )
          )
      )
    )
  );

  /**
   * Update Role Permissions
   */
  updateRolePermissions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionActions.updateRolePermissions),
      exhaustMap(({ roleId, permissionIds }) =>
        this.api
          .put<LocalRolePermission>(
            API_ENDPOINTS.ROLE_PERMISSION.UPDATE_PERMISSIONS(roleId),
            { permissionIds }
          )
          .pipe(
            map((localRolePermission) =>
              PermissionActions.updateRolePermissionsSuccess({
                rolePermission: this.toRolePermission(localRolePermission),
              })
            ),
            catchError((error) =>
              of(
                PermissionActions.updateRolePermissionsFailure({
                  error: error.message,
                })
              )
            )
          )
      )
    )
  );

  /**
   * Delete Role
   */
  deleteRole$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionActions.deleteRole),
      exhaustMap(({ id }) =>
        this.api.delete(API_ENDPOINTS.ROLE_PERMISSION.DELETE(id)).pipe(
          map(() => PermissionActions.deleteRoleSuccess({ id })),
          catchError((error) =>
            of(PermissionActions.deleteRoleFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Show Success Toasts
   */
  showSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          PermissionActions.createRoleSuccess,
          PermissionActions.updateRoleSuccess,
          PermissionActions.updateRolePermissionsSuccess,
          PermissionActions.deleteRoleSuccess
        ),
        tap((action) => {
          if (action.type === PermissionActions.createRoleSuccess.type) {
            this.toastr.showSuccess('Role created successfully');
          } else if (action.type === PermissionActions.updateRoleSuccess.type) {
            this.toastr.showSuccess('Role updated successfully');
          } else if (
            action.type === PermissionActions.updateRolePermissionsSuccess.type
          ) {
            this.toastr.showSuccess('Role permissions updated successfully');
          } else if (action.type === PermissionActions.deleteRoleSuccess.type) {
            this.toastr.showSuccess('Role deleted successfully');
          }
        })
      ),
    { dispatch: false }
  );

  /**
   * Show Error Toasts
   */
  showError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          PermissionActions.loadPermissionsFailure,
          PermissionActions.loadRolesWithPermissionsFailure,
          PermissionActions.loadRolePermissionsFailure,
          PermissionActions.createRoleFailure,
          PermissionActions.updateRoleFailure,
          PermissionActions.updateRolePermissionsFailure,
          PermissionActions.deleteRoleFailure
        ),
        tap(({ error }) => {
          this.toastr.showError(error);
        })
      ),
    { dispatch: false }
  );

  /**
   * Map LocalPermission to Permission
   */
  private toPermission(local: LocalPermission): Permission {
    return {
      id: local.serverId.toString(),
      publicId: local.publicId,
      permKey: local.permKey,
      module: local.module,
      action: local.action,
    };
  }

  /**
   * Map LocalRoleWithPermissions to RoleWithPermissions
   */
  private toRoleWithPermissions(
    local: LocalRoleWithPermissions
  ): RoleWithPermissions {
    return {
      id: local.serverId.toString(),
      publicId: local.publicId,
      roleName: local.roleName,
      userCount: local.userCount,
      permissions: local.permissions,
      isActive: true,
    };
  }

  /**
   * Map LocalRolePermission to RolePermission
   */
  private toRolePermission(local: LocalRolePermission): RolePermission {
    return {
      roleId: local.roleId.toString(),
      rolePublicId: local.rolePublicId,
      roleName: local.roleName,
      permissions: local.permissions.map((p) => this.toPermission(p)),
    };
  }
}
