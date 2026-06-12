import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { User, UserFilters } from './user.model';
import { UserActions } from './user.actions';

/**
 * Users State Interface
 */
export interface UsersState extends EntityState<User> {
  selectedUserId: string | null;
  filters: UserFilters;
  searchResults: User[];
  total: number;
  isLoading: boolean;
  error: string | null;
}

/**
 * Entity Adapter
 */
export const usersAdapter: EntityAdapter<User> = createEntityAdapter<User>({
  selectId: (user) => user.id,
  sortComparer: (a, b) => a.username.toLowerCase().localeCompare(b.username.toLowerCase()),
});

/**
 * Initial State
 */
export const initialUsersState: UsersState = usersAdapter.getInitialState({
  selectedUserId: null,
  filters: {},
  searchResults: [],
  total: 0,
  isLoading: false,
  error: null,
});

/**
 * Users Reducer
 */
export const usersReducer = createReducer(
  initialUsersState,

  // Load Users
  on(UserActions.loadUsers, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(UserActions.loadUsersSuccess, (state, { users, total }) =>
    usersAdapter.setAll(users, {
      ...state,
      total,
      isLoading: false,
    })
  ),

  on(UserActions.loadUsersFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Load Single User
  on(UserActions.loadUser, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(UserActions.loadUserSuccess, (state, { user }) =>
    usersAdapter.upsertOne(user, {
      ...state,
      selectedUserId: user.id,
      isLoading: false,
    })
  ),

  on(UserActions.loadUserFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Create User
  on(UserActions.createUser, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(UserActions.createUserSuccess, (state, { user }) =>
    usersAdapter.addOne(user, {
      ...state,
      selectedUserId: user.id,
      total: state.total + 1,
      isLoading: false,
    })
  ),

  on(UserActions.createUserFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Update User
  on(UserActions.updateUser, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(UserActions.updateUserSuccess, (state, { user }) =>
    usersAdapter.updateOne(
      { id: user.id, changes: user },
      { ...state, isLoading: false }
    )
  ),

  on(UserActions.updateUserFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Delete User
  on(UserActions.deleteUser, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(UserActions.deleteUserSuccess, (state, { id }) =>
    usersAdapter.removeOne(id, {
      ...state,
      selectedUserId: state.selectedUserId === id ? null : state.selectedUserId,
      total: state.total - 1,
      isLoading: false,
    })
  ),

  on(UserActions.deleteUserFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Filters
  on(UserActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
  })),

  on(UserActions.clearFilters, (state) => ({
    ...state,
    filters: {},
  })),

  // Search
  on(UserActions.searchUsersSuccess, (state, { users }) => ({
    ...state,
    searchResults: users,
  })),

  // Selection
  on(UserActions.selectUser, (state, { id }) => ({
    ...state,
    selectedUserId: id,
  })),

  on(UserActions.clearSelection, (state) => ({
    ...state,
    selectedUserId: null,
  })),

  // Clear Error
  on(UserActions.clearError, (state) => ({
    ...state,
    error: null,
  }))
);
