// src/app/components/task-2-contact-form/contact-list/contact-list.component.ts

import { Component, OnInit, OnDestroy, Output, EventEmitter, ViewChild, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ContactResponse } from '../../models/contact.model';
import { ContactService } from '../../services/contact.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-contact-list',
  templateUrl: './contact-list.component.html',
  standalone: false,
  styleUrls: ['./contact-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ContactListComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @Input() isLoading = false;
  @Output() editContact = new EventEmitter<ContactResponse>();

  displayedColumns: string[] = ['id', 'name', 'email', 'mobile', 'age', 'status', 'actions'];
  dataSource: MatTableDataSource<ContactResponse> = new MatTableDataSource();
  searchControl = new FormControl('');
  filterControl = new FormControl('all');
  
  allContacts: ContactResponse[] = [];
  isDeleting = false;
  
  private destroy$ = new Subject<void>();

  constructor(
    private contactService: ContactService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadContacts();
    this.setupSearch();
    this.setupFilter();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load all contacts
   */
  private loadContacts(): void {
    this.contactService.contacts$
      .pipe(takeUntil(this.destroy$))
      .subscribe(contacts => {
        this.allContacts = contacts;
        this.applyFiltersAndSearch();
      });

    // Initial load
    this.contactService.loadAllContacts();
  }

  /**
   * Setup search functionality
   */
  private setupSearch(): void {
    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.applyFiltersAndSearch();
      });
  }

  /**
   * Setup filter functionality
   */
  private setupFilter(): void {
    this.filterControl.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.applyFiltersAndSearch();
      });
  }

  /**
   * Apply filters and search
   */
  private applyFiltersAndSearch(): void {
    let filtered = [...this.allContacts];

    // Apply search
    const searchTerm = this.searchControl.value?.toLowerCase() || '';
    if (searchTerm) {
      filtered = filtered.filter(contact =>
        contact.first_name.toLowerCase().includes(searchTerm) ||
        contact.last_name.toLowerCase().includes(searchTerm) ||
        contact.emailId.toLowerCase().includes(searchTerm) ||
        contact.mobilenumber.toString().includes(searchTerm)
      );
    }

    // Apply status filter
    const filterValue = this.filterControl.value;
    if (filterValue !== 'all') {
      const isActive = filterValue === 'active';
      filtered = filtered.filter(contact => contact.status === isActive);
    }

    this.dataSource.data = filtered;
    
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
    if (this.sort) {
      this.dataSource.sort = this.sort;
    }
  }

  /**
   * Get full name
   */
  getFullName(contact: ContactResponse): string {
    return `${contact.first_name} ${contact.last_name}`;
  }

  /**
   * Edit contact
   */
  onEdit(contact: ContactResponse): void {
    this.editContact.emit(contact);
  }

  /**
   * Delete contact
   */
  onDelete(contact: ContactResponse): void {
    const confirmed = confirm(
      `Are you sure you want to delete ${contact.first_name} ${contact.last_name}?`
    );

    if (!confirmed) return;

    this.isDeleting = true;
    this.contactService.deleteContact(contact.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.notificationService.success('Contact deleted successfully!');
          this.isDeleting = false;
          this.applyFiltersAndSearch();
        },
        error: (error) => {
          console.error('Delete error:', error);
          this.notificationService.error('Failed to delete contact. Please try again.');
          this.isDeleting = false;
        }
      });
  }

  /**
   * Clear search
   */
  clearSearch(): void {
    this.searchControl.setValue('');
  }

  /**
   * Get status label
   */
  getStatusLabel(status: boolean): string {
    return status ? 'Active' : 'Inactive';
  }

  /**
   * Get status color
   */
  getStatusColor(status: boolean): string {
    return status ? 'success' : 'warn';
  }

  /**
   * Refresh contacts
   */
  refreshContacts(): void {
    this.contactService.loadAllContacts();
    this.notificationService.info('Contacts refreshed');
  }
}
