// src/app/components/task-2-contact-form/contact-form/contact-form.component.ts

import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy, OnDestroy, SimpleChanges, OnChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Contact, GenderType } from '../../models/contact.model';
import { ContactService } from '../../services/contact.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-contact-form',
  templateUrl: './contact-form.component.html',
  standalone: false,
  styleUrls: ['./contact-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ContactFormComponent implements OnInit, OnDestroy, OnChanges {
  @Input() contactToEdit: Contact | null = null;
  @Input() isLoading = false;
  @Output() contactSaved = new EventEmitter<void>();
  @Output() cancelEdit = new EventEmitter<void>();

  contactForm!: FormGroup;
  genderOptions = Object.values(GenderType);
  isSubmitting = false;
  showPassword = false;

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private contactService: ContactService,
    private notificationService: NotificationService
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    if (this.contactToEdit) {
      this.populateForm(this.contactToEdit);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['contactToEdit'] && this.contactForm) {
      if (this.contactToEdit) {
        this.populateForm(this.contactToEdit);
      } else {
        this.resetFormCompletely();
      }
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Initialize form with default values and validators
   */
  private initializeForm(): void {
    this.contactForm = this.fb.group({
      first_name: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(50),
        Validators.pattern(/^[a-zA-Z\s]*$/)
      ]],
      last_name: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(50),
        Validators.pattern(/^[a-zA-Z\s]*$/)
      ]],
      emailId: ['', [
        Validators.required,
        Validators.email
      ]],
      age: ['', [
        Validators.required,
        Validators.min(18),
        Validators.max(120)
      ]],
      gender: ['', Validators.required],
      mobilenumber: ['', [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(10),
        Validators.pattern(/^[0-9]{10}$/)
      ]],
      pan_no: ['', [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(10),
        this.panValidator()
      ]],
      adhaar_no: ['', [
        Validators.required,
        Validators.minLength(12),
        Validators.maxLength(12),
        Validators.pattern(/^[0-9]{12}$/)
      ]],
      status: [true, Validators.required]
    });
  }

  /**
   * PAN validation (Indian format)
   */
  private panValidator() {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const value = control.value;
      if (!value) return null;

      const panPattern = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
      const valid = panPattern.test(value.toUpperCase());

      return valid ? null : { invalidPan: true };
    };
  }

  /**
   * Populate form with existing contact data - FIXED VERSION
   */
  private populateForm(contact: Contact): void {
    // Set the values
    this.contactForm.patchValue({
      first_name: contact.first_name || '',
      last_name: contact.last_name || '',
      emailId: contact.emailId || '',
      age: contact.age || '',
      gender: contact.gender || '',
      mobilenumber: contact.mobilenumber || '',
      pan_no: (contact.pan_no || '').toUpperCase(),
      adhaar_no: contact.adhaar_no || '',
      status: contact.status ?? true
    });

    // Mark form as valid and update status
    this.contactForm.markAsPristine();
    this.contactForm.markAsUntouched();
    
    // Force re-evaluation of form validity
    Object.keys(this.contactForm.controls).forEach(key => {
      const control = this.contactForm.get(key);
      control?.updateValueAndValidity({ emitEvent: false });
    });
  }

  /**
   * Completely reset the form
   */
  private resetFormCompletely(): void {
    this.contactForm.reset({
      first_name: '',
      last_name: '',
      emailId: '',
      age: '',
      gender: '',
      mobilenumber: '',
      pan_no: '',
      adhaar_no: '',
      status: true
    });

    this.contactForm.markAsPristine();
    this.contactForm.markAsUntouched();
  }

  /**
   * Clear all form errors immediately
   */
  private clearAllErrors(): void {
    Object.keys(this.contactForm.controls).forEach(key => {
      const control = this.contactForm.get(key);
      if (control) {
        control.setErrors(null);
        control.clearAsyncValidators();
        control.markAsPristine();
        control.markAsUntouched();
      }
    });

    this.contactForm.setErrors(null);
    this.contactForm.markAsPristine();
    this.contactForm.markAsUntouched();
  }

  /**
   * Clear form completely - removes all error states and red colors
   */
  private clearFormCompletely(): void {
    // Reset all form controls
    Object.keys(this.contactForm.controls).forEach(key => {
      const control = this.contactForm.get(key);
      if (control) {
        control.reset(undefined, { emitEvent: false });
        control.setErrors(null);
        control.clearAsyncValidators();
        control.markAsPristine();
        control.markAsUntouched();
        control.updateValueAndValidity({ emitEvent: false });
      }
    });

    // Reset entire form group
    this.contactForm.reset({
      first_name: '',
      last_name: '',
      emailId: '',
      age: '',
      gender: '',
      mobilenumber: '',
      pan_no: '',
      adhaar_no: '',
      status: true
    }, { emitEvent: false });

    this.contactForm.setErrors(null);
    this.contactForm.markAsPristine();
    this.contactForm.markAsUntouched();
    this.contactForm.updateValueAndValidity({ emitEvent: false });
  }

  /**
   * Get form control for template
   */
  get f() {
    return this.contactForm.controls;
  }

  /**
   * Check if field is invalid and touched
   */
  isFieldInvalid(fieldName: string): boolean {
    const field = this.contactForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  /**
   * Get error message for field
   */
  getErrorMessage(fieldName: string): string {
    const control = this.contactForm.get(fieldName);
    if (!control || !control.errors) return '';

    const errors = control.errors;

    if (errors['required']) return `${this.formatFieldName(fieldName)} is required`;
    if (errors['minlength']) return `${this.formatFieldName(fieldName)} must be at least ${errors['minlength'].requiredLength} characters`;
    if (errors['maxlength']) return `${this.formatFieldName(fieldName)} cannot exceed ${errors['maxlength'].requiredLength} characters`;
    if (errors['email']) return 'Please enter a valid email address';
    if (errors['min']) return `${this.formatFieldName(fieldName)} must be at least ${errors['min'].min}`;
    if (errors['max']) return `${this.formatFieldName(fieldName)} cannot exceed ${errors['max'].max}`;
    if (errors['pattern']) {
      if (fieldName === 'first_name' || fieldName === 'last_name') {
        return `${this.formatFieldName(fieldName)} can only contain letters and spaces`;
      }
      if (fieldName === 'mobilenumber') {
        return 'Mobile number must be 10 digits';
      }
      if (fieldName === 'adhaar_no') {
        return 'Aadhaar number must be 12 digits';
      }
    }
    if (errors['invalidPan']) return 'Please enter a valid PAN number (Format: AAAAA0000A)';

    return 'Invalid input';
  }

  /**
   * Format field name for display
   */
  private formatFieldName(fieldName: string): string {
    return fieldName
      .replace(/_/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .toLowerCase()
      .replace(/^./, char => char.toUpperCase())
      .trim();
  }

  /**
   * Handle form submission
   */
  onSubmit(): void {
    if (this.contactForm.invalid) {
      this.notificationService.error('Please fill all required fields correctly');
      this.markFormGroupTouched(this.contactForm);
      return;
    }

    this.isSubmitting = true;
    const formData = this.contactForm.value;

    if (this.contactToEdit && this.contactToEdit.id) {
      // UPDATE existing contact
      this.contactService.updateContact(this.contactToEdit.id, formData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.notificationService.success('Contact updated successfully!');
            this.isSubmitting = false;
            // IMMEDIATELY clear form before emitting
            this.clearAllErrors();
            setTimeout(() => {
              this.clearFormCompletely();
            }, 100);
            this.contactSaved.emit();
          },
          error: (error) => {
            console.error('Update error:', error);
            this.notificationService.error('Failed to update contact. Please try again.');
            this.isSubmitting = false;
          }
        });
    } else {
      // CREATE new contact
      this.contactService.createContact(formData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.notificationService.success('Contact created successfully!');
            this.isSubmitting = false;
            // IMMEDIATELY clear form before emitting
            this.clearAllErrors();
            setTimeout(() => {
              this.clearFormCompletely();
            }, 100);
            this.contactSaved.emit();
          },
          error: (error) => {
            console.error('Create error:', error);
            this.notificationService.error('Failed to create contact. Please try again.');
            this.isSubmitting = false;
          }
        });
    }
  }

  /**
   * Reset form
   */
  onReset(): void {
    this.resetFormCompletely();

    if (this.contactToEdit) {
      this.cancelEdit.emit();
    }
  }

  /**
   * Mark all fields as touched to show validation errors
   */
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }
}
