import { Injectable, signal } from '@angular/core';
import * as faceapi from '@vladmandic/face-api';

@Injectable({ providedIn: 'root' })
export class FaceApiService {
  readonly ready = signal(false);
  readonly loadError = signal<string | null>(null);

  private loading: Promise<void> | null = null;

  ensureModels(): Promise<void> {
    if (this.ready()) {
      return Promise.resolve();
    }
    if (this.loading) {
      return this.loading;
    }

    this.loading = (async () => {
      try {
        const base = '/models';
        await Promise.all([
          faceapi.nets.ssdMobilenetv1.loadFromUri(base),
          faceapi.nets.faceLandmark68Net.loadFromUri(base),
          faceapi.nets.faceRecognitionNet.loadFromUri(base),
        ]);
        this.ready.set(true);
        this.loadError.set(null);
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Failed to load face models';
        this.loadError.set(msg);
        throw e;
      }
    })();

    return this.loading;
  }

  /** Returns 128-d face descriptor from a data URL, or null if not exactly one face. */
  async extractDescriptor(dataUrl: string): Promise<{
    descriptor: Float32Array | null;
    faceCount: number;
    message: string;
  }> {
    await this.ensureModels();

    const img = await faceapi.fetchImage(dataUrl);
    const detections = await faceapi
      .detectAllFaces(img, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 }))
      .withFaceLandmarks()
      .withFaceDescriptors();

    const count = detections.length;
    if (count === 0) {
      return {
        descriptor: null,
        faceCount: 0,
        message: 'No face detected. Face the camera with good lighting.',
      };
    }
    if (count > 1) {
      return {
        descriptor: null,
        faceCount: count,
        message: 'Multiple faces detected. Only you should be in the photo.',
      };
    }

    return {
      descriptor: detections[0].descriptor,
      faceCount: 1,
      message: 'OK',
    };
  }

  descriptorToArray(descriptor: Float32Array): number[] {
    return Array.from(descriptor);
  }
}
