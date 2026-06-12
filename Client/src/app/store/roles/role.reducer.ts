import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Role } from './role.model';
import { RoleActions } from './role.actions';

/**
 * Roles State Interface
 */
export interface RolesState extends EntityState<Role> {
  selectedRoleId: string | null;
  isLoading: boolean;
  error: string | null;
}

/**
 * Entity Adapter
 */
export const rolesAdapter: EntityAdapter<Role> = createEntityAdapter<Role>({
  selectId: (role) => role.id,
  sortComparer: (a, b) => a.roleName.toLowerCase().localeCompare(b.roleName.toLowerCase()),
});

/**
 * Initial State
 */
export const initialRolesState: RolesState = rolesAdapter.getInitialState({
  selectedRoleId: null,
  isLoading: false,
  error: null,
});

/**
 * Roles Reducer
 */
export const rolesReducer = createReducer(
  initialRolesState,

  // Load Roles
  on(RoleActions.loadRoles, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(RoleActions.loadRolesSuccess, (state, { roles }) =>
    rolesAdapter.setAll(roles, {
      ...state,
      isLoading: false,
    })
  ),

  on(RoleActions.loadRolesFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Load Single Role
  on(RoleActions.loadRole, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(RoleActions.loadRoleSuccess, (state, { role }) =>
    rolesAdapter.upsertOne(role, {
      ...state,
      selectedRoleId: role.id,
      isLoading: false,
    })
  ),

  on(RoleActions.loadRoleFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Selection
  on(RoleActions.selectRole, (state, { id }) => ({
    ...state,
    selectedRoleId: id,
  })),

  on(RoleActions.clearSelection, (state) => ({
    ...state,
    selectedRoleId: null,
  })),

  // Clear Error
  on(RoleActions.clearError, (state) => ({
    ...state,
    error: null,
  }))
);
