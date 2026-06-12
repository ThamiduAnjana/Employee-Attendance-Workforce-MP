import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { routes } from '../../../core/core.index';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { AppState } from '../../../store';
import { AuthActions } from '../../../store/auth/auth.actions';
import { selectAuthLoading, selectAuthError } from '../../../store/auth/auth.selectors';

@Component({
    selector: 'app-signin',
    templateUrl: './signin.component.html',
    styleUrl: './signin.component.scss',
    imports: [RouterLink, CommonModule, ReactiveFormsModule]
})
export class SigninComponent implements OnInit {
  public routes = routes;
  public signinForm: FormGroup;
  public isLoading$: Observable<boolean>;
  public error$: Observable<string | null>;
  public password: boolean[] = [false];
  public year = new Date().getFullYear().toString();

  constructor(
    private fb: FormBuilder,
    private store: Store<AppState>
  ) {
    this.signinForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.isLoading$ = this.store.select(selectAuthLoading);
    this.error$ = this.store.select(selectAuthError);
  }

  ngOnInit(): void {
    this.store.dispatch(AuthActions.clearError());
  }

  onSubmit(): void {
    if (this.signinForm.valid) {
      const { username, password } = this.signinForm.value;
      this.store.dispatch(AuthActions.login({ credentials: { username, password } }));
    } else {
      this.signinForm.markAllAsTouched();
    }
  }

  public togglePassword(index: number): void {
    this.password[index] = !this.password[index];
  }

  public clearError(): void {
    this.store.dispatch(AuthActions.clearError());
  }
}
