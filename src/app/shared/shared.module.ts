import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { SystemAlertStripComponent } from './components/system-alert-strip/system-alert-strip.component';


@NgModule({
  declarations: [
    SystemAlertStripComponent
  ],
  imports: [
    CommonModule,
     IonicModule,
    FormsModule,
  ],
  exports:[
    SystemAlertStripComponent
  ]
})
export class SharedModule { }
