// src/app/services/contact.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Contact,ContactResponse } from '../models/contact.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private apiUrl = `${environment.apiUrl}/Contact/profile`;
  
  // Observable state management
  private contactsSubject = new BehaviorSubject<ContactResponse[]>([]);
  public contacts$ = this.contactsSubject.asObservable();
  
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadAllContacts();
  }

  /**
   * Fetch all contacts from the API
   */
  loadAllContacts(): void {
    this.setLoading(true);
    this.http.get<ContactResponse[]>(this.apiUrl)
      .pipe(
        tap(contacts => {
          this.contactsSubject.next(contacts);
          this.setLoading(false);
        }),
        catchError(error => {
          this.setLoading(false);
          console.error('Error loading contacts:', error);
          return throwError(() => error);
        })
      )
      .subscribe();
  }

  /**
   * Get all contacts as observable
   */
  getAllContacts(): Observable<ContactResponse[]> {
    return this.http.get<ContactResponse[]>(this.apiUrl)
      .pipe(
        tap(contacts => this.contactsSubject.next(contacts)),
        catchError(this.handleError)
      );
  }

  /**
   * Get single contact by ID
   */
  getContactById(id: string): Observable<ContactResponse> {
    this.setLoading(true);
    return this.http.get<ContactResponse>(`${this.apiUrl}/${id}`)
      .pipe(
        tap(() => this.setLoading(false)),
        catchError(error => {
          this.setLoading(false);
          return this.handleError(error);
        })
      );
  }

  /**
   * Create new contact
   */
  createContact(contact: Omit<Contact, 'id'>): Observable<ContactResponse> {
    this.setLoading(true);
    const payload = {
      ...contact,
      createdAt: new Date().toISOString().split('T')[0]
    };
    
    return this.http.post<ContactResponse>(this.apiUrl, payload)
      .pipe(
        tap(newContact => {
          const currentContacts = this.contactsSubject.value;
          this.contactsSubject.next([...currentContacts, newContact]);
          this.setLoading(false);
        }),
        catchError(error => {
          this.setLoading(false);
          return this.handleError(error);
        })
      );
  }

  /**
   * Update existing contact
   */
  updateContact(id: string, contact: Partial<Contact>): Observable<ContactResponse> {
    this.setLoading(true);
    return this.http.put<ContactResponse>(`${this.apiUrl}/${id}`, contact)
      .pipe(
        tap(updatedContact => {
          const currentContacts = this.contactsSubject.value;
          const index = currentContacts.findIndex(c => c.id === id);
          if (index !== -1) {
            currentContacts[index] = updatedContact;
            this.contactsSubject.next([...currentContacts]);
          }
          this.setLoading(false);
        }),
        catchError(error => {
          this.setLoading(false);
          return this.handleError(error);
        })
      );
  }

  /**
   * Delete contact by ID
   */
  deleteContact(id: string): Observable<any> {
    this.setLoading(true);
    return this.http.delete(`${this.apiUrl}/${id}`)
      .pipe(
        tap(() => {
          const currentContacts = this.contactsSubject.value;
          this.contactsSubject.next(
            currentContacts.filter(c => c.id !== id)
          );
          this.setLoading(false);
        }),
        catchError(error => {
          this.setLoading(false);
          return this.handleError(error);
        })
      );
  }

  /**
   * Set loading state
   */
  private setLoading(isLoading: boolean): void {
    this.loadingSubject.next(isLoading);
  }

  /**
   * Error handling
   */
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }

  /**
   * Get current contacts
   */
  getCurrentContacts(): ContactResponse[] {
    return this.contactsSubject.value;
  }

  /**
   * Search contacts locally (client-side filtering)
   */
  searchContacts(searchTerm: string): Observable<ContactResponse[]> {
    return new Observable(observer => {
      const filtered = this.contactsSubject.value.filter(contact =>
        contact.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.emailId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.mobilenumber.toString().includes(searchTerm)
      );
      observer.next(filtered);
      observer.complete();
    });
  }
}
