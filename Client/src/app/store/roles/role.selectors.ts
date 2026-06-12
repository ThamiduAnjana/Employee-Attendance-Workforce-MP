import { createFeatureSelector, createSelector } from '@ngrx/store';
import { RolesState, rolesAdapter } from './role.reducer';

/**
 * Feature Selector
 */
export const selectRolesState = createFeatureSelector<RolesState>('roles');

/**
 * Entity Selectors
 */
const { selectIds, selectEntities, selectAll, selectTotal } = rolesAdapter.getSelectors();

export const selectRoleIds = createSelector(selectRolesState, selectIds);
export const selectRoleEntities = createSelector(selectRolesState, selectEntities);
export const selectAllRoles = createSelector(selectRolesState, selectAll);
export const selectRolesTotal = createSelector(selectRolesState, selectTotal);

/**
 * Loading & Error Selectors
 */
export const selectRolesLoading = createSelector(
  selectRolesState,
  (state) => state.isLoading
);

export const selectRolesError = createSelector(
  selectRolesState,
  (state) => state.error
);

/**
 * Single Role Selectors
 */
export const selectSelectedRoleId = createSelector(
  selectRolesState,
  (state) => state.selectedRoleId
);

export const selectSelectedRole = createSelector(
  selectRoleEntities,
  selectSelectedRoleId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

export const selectRoleById = (id: string) =>
  createSelector(selectRoleEntities, (entities) => entities[id]);
