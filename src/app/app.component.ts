// src/app/app.component.ts

import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false,
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'Angular Practical Assignment';
  currentTab = 0;

  tabs = [
    { label: 'Task 1: Message Campaign', value: 0 },
    { label: 'Task 2: Contact Management', value: 1 }
  ];

  onTabChange(tabIndex: number): void {
    this.currentTab = tabIndex;
  }
}
