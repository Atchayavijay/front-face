import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from '../../core/auth.service';
import { FaceApiService } from '../../core/face-api.service';
import { FaceCaptureService } from '../../core/face-capture.service';
import { WebcamCaptureComponent } from '../../shared/webcam-capture/webcam-capture.component';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, WebcamCaptureComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly faceCapture = inject(FaceCaptureService);
  private readonly faceApi = inject(FaceApiService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly modelsLoading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly faceImageBase64 = signal<string | null>(null);
  readonly faceEmbedding = signal<number[] | null>(null);

  readonly form = this.fb.nonNullable.group({
    phoneNumber: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{10,15}$/)]],
  });

  ngOnInit(): void {
    this.faceApi.ensureModels().then(
      () => this.modelsLoading.set(false),
      () => {
        this.modelsLoading.set(false);
        this.errorMessage.set(
          this.faceApi.loadError() ?? 'Could not load face detection models.',
        );
      },
    );
  }

  async onFaceCaptured(dataUrl: string): Promise<void> {
    this.errorMessage.set(null);
    this.faceImageBase64.set(this.faceCapture.toBase64Payload(dataUrl));
    this.faceEmbedding.set(null);

    try {
      const result = await this.faceApi.extractDescriptor(dataUrl);
      if (result.faceCount !== 1 || !result.descriptor) {
        this.errorMessage.set(result.message);
        return;
      }
      this.faceEmbedding.set(this.faceApi.descriptorToArray(result.descriptor));
    } catch {
      this.errorMessage.set('Face detection failed. Refresh the page and try again.');
    }
  }

  submit(): void {
    this.errorMessage.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (!this.faceImageBase64()) {
      this.errorMessage.set('Please capture your face before logging in.');
      return;
    }

    if (!this.faceEmbedding()?.length) {
      this.errorMessage.set('No valid face detected. Capture again with only your face visible.');
      return;
    }

    this.loading.set(true);

    this.auth
      .login({
        phoneNumber: this.form.controls.phoneNumber.value,
        faceImageBase64: this.faceImageBase64()!,
        faceEmbedding: this.faceEmbedding()!,
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.router.navigate(['/']);
        },
        error: (err: HttpErrorResponse) => {
          this.loading.set(false);
          const msg = err.error?.message ?? 'Login failed.';
          console.error('Login failed:', err.status, msg);
          this.errorMessage.set(msg);
        },
      });
  }
}
