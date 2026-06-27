// src/app/components/task-2-contact-form/contact-container/contact-container.component.ts

import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Contact, ContactResponse } from '../../models/contact.model';
import { ContactService } from '../../services/contact.service';

@Component({
  selector: 'app-contact-container',
  templateUrl: './contact-container.component.html',
  standalone: false,
  styleUrls: ['./contact-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ContactContainerComponent implements OnInit, OnDestroy {
  selectedContact: Contact | null = null;
  isLoading = false;
  
  private destroy$ = new Subject<void>();

  constructor(private contactService: ContactService) {}

  ngOnInit(): void {
    this.contactService.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => {
        this.isLoading = loading;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Handle edit contact
   */
  onEditContact(contact: ContactResponse): void {
    const contactForEdit: Contact = {
      id: contact.id,
      createdAt: contact.createdAt,
      first_name: contact.first_name,
      last_name: contact.last_name,
      emailId: contact.emailId,
      age: contact.age,
      gender: contact.gender,
      mobilenumber: contact.mobilenumber,
      pan_no: contact.pan_no,
      adhaar_no: contact.adhaar_no,
      status: contact.status
    };
    this.selectedContact = contactForEdit;
    this.scrollToForm();
  }

  /**
   * Handle contact saved
   */
  onContactSaved(): void {
    this.selectedContact = null;
  }

  /**
   * Handle cancel edit
   */
  onCancelEdit(): void {
    this.selectedContact = null;
  }

  /**
   * Scroll to form
   */
  private scrollToForm(): void {
    setTimeout(() => {
      const formElement = document.querySelector('app-contact-form');
      if (formElement) {
        formElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }
}
