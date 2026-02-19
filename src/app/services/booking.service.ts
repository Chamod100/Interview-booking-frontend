import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BookingService {

  private apiUrl = 'http://localhost:8080/bookings';

  constructor(private http: HttpClient) { }

  getSlotsByDate(date: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/slots?date=${date}`);
  }

  book(slotId: number, candidateId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/book`, { slotId, candidateId });
  }

  bookNewCandidate(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/book-new`, data);
  }

  createSlot(slotData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/slots`, slotData);
  }

  getBookingDetails(slotId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/details/${slotId}`);
  }
}