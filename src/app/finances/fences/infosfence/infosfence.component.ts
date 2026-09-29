import { Component, OnInit, Input } from '@angular/core';
import { VersementsComponent } from '../versements/versements.component';
import { Fences } from 'src/app/interfaces/fences';
import { FenceTicketing } from 'src/app/interfaces/fenceticketing';
import { Invoice } from 'src/app/interfaces/invoices';
import { AppservicesService } from 'src/app/services/appservices.service';
import { InvoiceService } from 'src/app/services/invoice.service';

@Component({
  selector: 'app-infosfence',
  templateUrl: './infosfence.component.html',
  styleUrls: ['./infosfence.component.scss'],
})
export class InfosfenceComponent implements OnInit {
@Input() fencesent: Fences={};
fencesticketing: FenceTicketing[]=[];
showprogress=false;
invoicetypefilter='all';
invoices:Invoice[]=[];

  constructor(public appserv: AppservicesService, private invoiceserv: InvoiceService) { }

  ngOnInit() {
    this.getlistinvoices();
  }

  async vertsement(){

    const modal =await  this.appserv.modalCtrl.create({
      component:VersementsComponent,
      componentProps:{'fencesent':this.fencesent},
      cssClass:"modal-border-radius-20"
    });
    (await modal).present();
    const {data,role} = await modal.onWillDismiss();
    if(role=='added'){

    }
  }

  getlistinvoices(){
    const objet={user_id:this.appserv.getactualuser().id,from:this.fencesent.fence.date_concerned,to:this.fencesent.fence.date_concerned};
    this.invoiceserv.invoicesdoneby(objet).subscribe(
      data=>{
        this.invoices=data;
        //console.log(data);
      },
      error=>{
        this.appserv.presentToast(`Impossible de récupérer les factures pour cette clôture`,'danger');
      }
    );
  }
}
