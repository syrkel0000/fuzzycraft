import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class TutorialService {
  private apiUrl = 'http://localhost:5000/api/tutorials';

  constructor(private http: HttpClient, private authService: AuthService) {}

  getAuthHeaders() {
    const token = this.authService.getToken();
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  createTutorial(data: any) {
    return this.http.post(this.apiUrl, data, {
      headers: this.getAuthHeaders(),
    });
  }

  getAllTutorials() {
    return this.http.get(this.apiUrl);
  }

  getTutorialById(id: string) {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  updateTutorial(id: string, data: any) {
    return this.http.put(`${this.apiUrl}/${id}`, data, {
      headers: this.getAuthHeaders(),
    });
  }

  deleteTutorial(id: string) {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.getAuthHeaders(),
    });
  }
}
