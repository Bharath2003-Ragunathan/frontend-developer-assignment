import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  trigger,
  transition,
  style,
  animate
} from '@angular/animations';

@Component({
  selector: 'app-message-campaign',
  templateUrl: './message-campaign.component.html',
  styleUrls: ['./message-campaign.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
    animations: [
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease', style({ opacity: 1 }))
      ]),
      transition(':leave', [
        animate('300ms ease', style({ opacity: 0 }))
      ])
    ])
  ]
})
export class MessageCampaignComponent implements OnInit {
  campaignForm!: FormGroup;
  showVariableDropdown = false;
  selectedTab = 'standard';
  searchText = '';
  selectedAttributes: string[] = [];

  attributesList = [
    'First Name',
    'Last Name',
    'Email',
    'Address',
    'City',
    'Country',
    'State',
    'Phone Number',
    'Gender',
    'Birth Date',
    'Customer ID',
    'Membership Level'
  ];

  constructor(private fb: FormBuilder) {
    this.initializeForm();
  }

  ngOnInit(): void {}

  private initializeForm(): void {
    this.campaignForm = this.fb.group({
      campaignName: ['', [Validators.required, Validators.minLength(3)]],
      language: ['English', Validators.required],
      imageUrl: [''],
      videoUrl: [''],
      documentUrl: [''],
      locationLatitude: [''],
      locationLongitude: [''],
      messageVariableOne: [''],
      messageVariableTwo: [''],
      buttonTextOne: [''],
      buttonTextTwo: [''],
      buttonTextThree: [''],
      urlParameter: ['']
    });
  }

  get filteredAttributes(): string[] {
    if (!this.searchText) {
      return this.attributesList;
    }
    return this.attributesList.filter(attr =>
      attr.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }

  openVariableDropdown(): void {
    this.showVariableDropdown = true;
  }

  closeVariableDropdown(): void {
    this.showVariableDropdown = false;
    this.searchText = '';
  }

  selectAttribute(attribute: string): void {
    const index = this.selectedAttributes.indexOf(attribute);
    if (index > -1) {
      this.selectedAttributes.splice(index, 1);
    } else {
      this.selectedAttributes.push(attribute);
    }
    const variableTwoControl = this.campaignForm.get('messageVariableTwo');
    if (variableTwoControl) {
      variableTwoControl.setValue(this.selectedAttributes.join(', '));
    }
  }

  isAttributeSelected(attribute: string): boolean {
    return this.selectedAttributes.includes(attribute);
  }

  refreshVariable(variableNum: number): void {
    const fieldName = variableNum === 1 ? 'messageVariableOne' : 'messageVariableTwo';
    this.campaignForm.get(fieldName)?.reset();
    if (variableNum === 2) {
      this.selectedAttributes = [];
    }
  }

  onSubmit(): void {
    if (this.campaignForm.valid) {
      console.log('Campaign Form Value:', this.campaignForm.value);
      // Add your submit logic here
    }
  }

  onReset(): void {
    this.campaignForm.reset({
      language: 'English'
    });
    this.showVariableDropdown = false;
    this.searchText = '';
    this.selectedAttributes = [];
  }

  get f() {
    return this.campaignForm.controls;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.campaignForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
