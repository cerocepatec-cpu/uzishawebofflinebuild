import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import {UzishaPageRoutingModule } from './uzisha-routing.module';
import { UzishaPage } from './uzisha.page';
import { MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { ConnectionServiceModule } from 'ng-connection-service';
import { Ng2SearchPipeModule } from 'ng2-search-filter';
import { MatBadgeModule } from '@angular/material/badge';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';
import { VerificationComponent } from './verification/verification.component';
import { MatTabsModule } from '@angular/material/tabs';
import { SelectsubservicesComponent } from 'src/app/selectsubservices/selectsubservices.component';
import { NewreservationComponent } from 'src/app/newreservation/newreservation.component';
import { TubdetailsComponent } from 'src/app/tubdetails/tubdetails.component';
import { TubsComponent } from 'src/app/tubs/tubs.component';
import { WelcomepageComponent } from 'src/app/welcomepage/welcomepage.component';
import { IonicEmojiModule } from 'ionic-emoji';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    UzishaPageRoutingModule,
    MatIconModule,
    HttpClientModule,
    MatMenuModule,
    MatSelectModule,
    FormsModule,
    ReactiveFormsModule,
    ConnectionServiceModule,
    Ng2SearchPipeModule,
    MatBadgeModule,
    NgxExtendedPdfViewerModule,
    MatTabsModule,
    IonicEmojiModule,
    SharedModule
  ],
  declarations: [
    UzishaPage, 
    VerificationComponent,
    SelectsubservicesComponent,
    NewreservationComponent,
    TubsComponent,
    WelcomepageComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class UzishaPageModule {}
