import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactContainer } from './contact-container';

describe('ContactContainer', () => {
  let component: ContactContainer;
  let fixture: ComponentFixture<ContactContainer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContactContainer],
    }).compileComponents();

    fixture = TestBed.createComponent(ContactContainer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
