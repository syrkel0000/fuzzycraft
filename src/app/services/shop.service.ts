import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ShopService {
  private apiUrl = 'http://localhost:5000/api/shop';

  constructor(private http: HttpClient) {}

  getProducts(category?: string): Observable<any> {
    let url = this.apiUrl;
    if (category) {
      url += `?category=${category}`;
    }
    return this.http.get(url);
  }

  getProductById(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  createProduct(data: any, token: string): Observable<any> {
    return this.http.post(this.apiUrl, data, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  updateProduct(id: string, data: any, token: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  deleteProduct(id: string, token: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}
