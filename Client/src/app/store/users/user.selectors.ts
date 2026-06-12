import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UsersState, usersAdapter } from './user.reducer';

/**
 * Feature Selector
 */
export const selectUsersState = createFeatureSelector<UsersState>('users');

/**
 * Entity Selectors
 */
const { selectIds, selectEntities, selectAll, selectTotal } = usersAdapter.getSelectors();

export const selectUserIds = createSelector(selectUsersState, selectIds);
export const selectUserEntities = createSelector(selectUsersState, selectEntities);
export const selectAllUsers = createSelector(selectUsersState, selectAll);
export const selectUsersTotal = createSelector(selectUsersState, selectTotal);

/**
 * Loading & Error Selectors
 */
export const selectUsersLoading = createSelector(
  selectUsersState,
  (state) => state.isLoading
);

export const selectUsersError = createSelector(
  selectUsersState,
  (state) => state.error
);

/**
 * Single User Selectors
 */
export const selectSelectedUserId = createSelector(
  selectUsersState,
  (state) => state.selectedUserId
);

export const selectSelectedUser = createSelector(
  selectUserEntities,
  selectSelectedUserId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

export const selectUserById = (id: string) =>
  createSelector(selectUserEntities, (entities) => entities[id]);

/**
 * Search Results Selector
 */
export const selectUserSearchResults = createSelector(
  selectUsersState,
  (state) => state.searchResults
);

/**
 * Filter Selectors
 */
export const selectUserFilters = createSelector(
  selectUsersState,
  (state) => state.filters
);

export const selectFilteredUsers = createSelector(
  selectAllUsers,
  selectUserFilters,
  (users, filters) => {
    let filtered = [...users];

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter((u) =>
        u.username.toLowerCase().includes(search) ||
        u.roles.some((r) => r.toLowerCase().includes(search))
      );
    }

    if (filters.status) {
      const isActive = filters.status === 'active';
      filtered = filtered.filter((u) => u.isActive === isActive);
    }

    return filtered;
  }
);

/**
 * Stats Selectors
 */
export const selectUsersStats = createSelector(selectAllUsers, (users) => ({
  total: users.length,
  active: users.filter((u) => u.isActive).length,
  inactive: users.filter((u) => !u.isActive).length,
}));
