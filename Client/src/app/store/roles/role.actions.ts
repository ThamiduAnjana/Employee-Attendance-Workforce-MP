import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Role } from './role.model';

/**
 * Role Actions
 */
export const RoleActions = createActionGroup({
  source: 'Roles',
  events: {
    // Load Roles
    'Load Roles': props<{ limit?: number }>(),
    'Load Roles Success': props<{ roles: Role[] }>(),
    'Load Roles Failure': props<{ error: string }>(),

    // Load Single Role
    'Load Role': props<{ id: string }>(),
    'Load Role Success': props<{ role: Role }>(),
    'Load Role Failure': props<{ error: string }>(),

    // Selection
    'Select Role': props<{ id: string }>(),
    'Clear Selection': emptyProps(),

    // Clear Error
    'Clear Error': emptyProps(),
  },
});
