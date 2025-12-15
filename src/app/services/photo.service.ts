import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class PhotoService {
  private apiUrl = 'http://localhost:5000/api/photos';

  constructor(private http: HttpClient, private authService: AuthService) {}

  getAuthHeaders() {
    const token = this.authService.getToken();
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  uploadPhoto(data: any) {
    return this.http.post(this.apiUrl, data, {
      headers: this.getAuthHeaders(),
    });
  }

  getPendingPhotos() {
    return this.http.get(`${this.apiUrl}/pending`, {
      headers: this.getAuthHeaders(),
    });
  }

  getApprovedPhotos() {
    return this.http.get(`${this.apiUrl}/approved`);
  }

  approvePhoto(id: string) {
    return this.http.put(
      `${this.apiUrl}/${id}/approve`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }

  rejectPhoto(id: string) {
    return this.http.put(
      `${this.apiUrl}/${id}/reject`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }

  deletePhoto(id: string) {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.getAuthHeaders(),
    });
  }

  viewPhoto(id: string) {
    return this.http.get(`${this.apiUrl}/${id}`, {
      headers: this.getAuthHeaders(),
    });
  }
}
