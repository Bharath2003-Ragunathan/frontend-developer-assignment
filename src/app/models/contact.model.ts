// src/app/models/contact.model.ts

export interface Contact {
  id?: string;
  createdAt: string;
  first_name: string;
  last_name: string;
  emailId: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  mobilenumber: number;
  pan_no: string;
  adhaar_no: string;
  status: boolean;
}

export interface ContactResponse {
  id: string;
  createdAt: string;
  first_name: string;
  last_name: string;
  emailId: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  mobilenumber: number;
  pan_no: string;
  adhaar_no: string;
  status: boolean;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  status: boolean;
}

export enum GenderType {
  MALE = 'Male',
  FEMALE = 'Female',
  OTHER = 'Other'
}
