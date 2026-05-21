import {
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  output,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-webcam-capture',
  imports: [],
  templateUrl: './webcam-capture.component.html',
  styleUrl: './webcam-capture.component.scss',
})
export class WebcamCaptureComponent implements OnDestroy {
  @ViewChild('video') videoRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly captured = output<string>();

  readonly isCameraOn = signal(false);
  readonly previewUrl = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);

  private stream: MediaStream | null = null;

  async startCamera(): Promise<void> {
    this.errorMessage.set(null);
    this.previewUrl.set(null);

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280, min: 640 },
          height: { ideal: 720, min: 480 },
        },
        audio: false,
      });

      const video = this.videoRef.nativeElement;
      video.srcObject = this.stream;
      video.style.transform = 'scaleX(-1)';
      await video.play();
      this.isCameraOn.set(true);
    } catch {
      this.errorMessage.set(
        'Could not access the camera. Allow permission or use HTTPS/localhost.',
      );
      this.isCameraOn.set(false);
    }
  }

  capturePhoto(): void {
    if (!this.isCameraOn()) {
      this.errorMessage.set('Start the camera before capturing a photo.');
      return;
    }

    const video = this.videoRef.nativeElement;
    const canvas = this.canvasRef.nativeElement;
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      this.errorMessage.set('Could not capture image.');
      return;
    }

    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    this.previewUrl.set(dataUrl);
    this.captured.emit(dataUrl);
    this.stopCamera();
  }

  stopCamera(): void {
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    this.isCameraOn.set(false);

    const video = this.videoRef?.nativeElement;
    if (video) {
      video.srcObject = null;
    }
  }

  ngOnDestroy(): void {
    this.stopCamera();
  }
}
