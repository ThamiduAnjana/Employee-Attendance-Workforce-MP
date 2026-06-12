import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { User, LoginRequest, RegisterRequest } from '../../core/service/auth/auth.service';

/**
 * Auth Actions
 */
export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    // Login
    'Login': props<{ credentials: LoginRequest }>(),
    'Login Success': props<{ user: User; accessToken: string; refreshToken: string }>(),
    'Login Failure': props<{ error: string }>(),

    // Register
    'Register': props<{ data: RegisterRequest }>(),
    'Register Success': props<{ user: User; accessToken: string; refreshToken: string }>(),
    'Register Failure': props<{ error: string }>(),

    // Logout
    'Logout': emptyProps(),
    'Logout Success': emptyProps(),

    // Token Refresh
    'Refresh Token': emptyProps(),
    'Refresh Token Success': props<{ accessToken: string; refreshToken: string }>(),
    'Refresh Token Failure': props<{ error: string }>(),

    // Load User from Storage
    'Load User': emptyProps(),
    'Load User Success': props<{ user: User }>(),
    'Load User Failure': emptyProps(),

    // Update Profile
    'Update Profile': props<{ data: Partial<User> }>(),
    'Update Profile Success': props<{ user: User }>(),
    'Update Profile Failure': props<{ error: string }>(),

    // Password
    'Forgot Password': props<{ email: string }>(),
    'Forgot Password Success': props<{ message: string }>(),
    'Forgot Password Failure': props<{ error: string }>(),

    'Reset Password': props<{ token: string; password: string }>(),
    'Reset Password Success': props<{ message: string }>(),
    'Reset Password Failure': props<{ error: string }>(),

    // Clear Error
    'Clear Error': emptyProps(),
  },
});
