import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MessageCampaignComponent } from './message-campaign.component';


describe('MessageCampaign', () => {
  let component: MessageCampaignComponent;
  let fixture: ComponentFixture<MessageCampaignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MessageCampaignComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MessageCampaignComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
