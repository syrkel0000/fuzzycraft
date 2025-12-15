import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class FeedbackService {
  private apiUrl = 'http://localhost:5000/api/feedback';

  constructor(private http: HttpClient, private authService: AuthService) {}

  getAuthHeaders() {
    const token = this.authService.getToken();
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  createFeedback(data: any) {
    return this.http.post(this.apiUrl, data, {
      headers: this.getAuthHeaders(),
    });
  }

  getFeedbackByPhoto(photoId: string) {
    return this.http.get(`${this.apiUrl}/photo/${photoId}`);
  }

  getFeedbackByTutorial(tutorialId: string) {
    return this.http.get(`${this.apiUrl}/tutorial/${tutorialId}`);
  }

  deleteFeedback(id: string) {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.getAuthHeaders(),
    });
  }
}
