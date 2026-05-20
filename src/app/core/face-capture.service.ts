import { Injectable } from '@angular/core';

/** Strips the data URL prefix so the API receives raw base64 only. */
@Injectable({
  providedIn: 'root',
})
export class FaceCaptureService {
  toBase64Payload(dataUrl: string): string {
    const commaIndex = dataUrl.indexOf(',');
    return commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl;
  }
}
