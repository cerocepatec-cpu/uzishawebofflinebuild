import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { PrintprovidersfinancesComponent } from './printprovidersfinances.component';

describe('PrintprovidersfinancesComponent', () => {
  let component: PrintprovidersfinancesComponent;
  let fixture: ComponentFixture<PrintprovidersfinancesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ PrintprovidersfinancesComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(PrintprovidersfinancesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
