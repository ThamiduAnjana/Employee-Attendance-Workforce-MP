import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { User, UserFilters } from './user.model';

/**
 * User Actions
 */
export const UserActions = createActionGroup({
  source: 'Users',
  events: {
    // Load Users
    'Load Users': props<{ limit?: number }>(),
    'Load Users Success': props<{ users: User[]; total: number }>(),
    'Load Users Failure': props<{ error: string }>(),

    // Load Single User
    'Load User': props<{ id: string }>(),
    'Load User Success': props<{ user: User }>(),
    'Load User Failure': props<{ error: string }>(),

    // Create User
    'Create User': props<{ user: Partial<User> & { password: string; pin?: string; roleIds?: string[]; branchIds?: { id: string; isDefault: boolean }[] } }>(),
    'Create User Success': props<{ user: User }>(),
    'Create User Failure': props<{ error: string }>(),

    // Update User
    'Update User': props<{ id: string; changes: Partial<User> & { password?: string; pin?: string; roleIds?: string[]; branchIds?: { id: string; isDefault: boolean }[] } }>(),
    'Update User Success': props<{ user: User }>(),
    'Update User Failure': props<{ error: string }>(),

    // Delete User
    'Delete User': props<{ id: string }>(),
    'Delete User Success': props<{ id: string }>(),
    'Delete User Failure': props<{ error: string }>(),

    // Search & Filter
    'Set Filters': props<{ filters: UserFilters }>(),
    'Clear Filters': emptyProps(),
    'Search Users': props<{ query: string }>(),
    'Search Users Success': props<{ users: User[] }>(),

    // Selection
    'Select User': props<{ id: string }>(),
    'Clear Selection': emptyProps(),

    // Clear Error
    'Clear Error': emptyProps(),
  },
});
