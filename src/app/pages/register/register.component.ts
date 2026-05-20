import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from '../../core/auth.service';
import { FaceCaptureService } from '../../core/face-capture.service';
import { WebcamCaptureComponent } from '../../shared/webcam-capture/webcam-capture.component';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, WebcamCaptureComponent],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly faceCapture = inject(FaceCaptureService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly successMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly faceImageBase64 = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    phoneNumber: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{10,15}$/)]],
  });

  onFaceCaptured(dataUrl: string): void {
    this.faceImageBase64.set(this.faceCapture.toBase64Payload(dataUrl));
    this.errorMessage.set(null);
  }

  submit(): void {
    this.successMessage.set(null);
    this.errorMessage.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (!this.faceImageBase64()) {
      this.errorMessage.set('Please capture your face before registering.');
      return;
    }

    this.loading.set(true);

    this.auth
      .register({
        phoneNumber: this.form.controls.phoneNumber.value,
        faceImageBase64: this.faceImageBase64()!,
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.successMessage.set('Registration successful. You can log in now.');
          setTimeout(() => this.router.navigate(['/login']), 1500);
        },
        error: (err: HttpErrorResponse) => {
          this.loading.set(false);
          this.errorMessage.set(
            err.error?.message ?? 'Registration failed. Is the backend running?',
          );
        },
      });
  }
}
