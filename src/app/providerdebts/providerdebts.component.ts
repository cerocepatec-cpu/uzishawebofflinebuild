import { Component, OnInit, Input,ViewChild, ElementRef } from '@angular/core';
import { Providers } from '../interfaces/providers';
import { AppservicesService } from '../services/appservices.service';
import { StockHistory } from '../interfaces/stockhistory';
import { ProvidersService } from '../services/providers.service';
import { IonInput } from '@ionic/angular';
import { TipquantityComponent } from '../tab2/tipquantity/tipquantity.component';
import { PosPrintingOptions } from '../interfaces/posprintingoptions';
import { PrintproviderpayementComponent } from '../printproviderpayement/printproviderpayement.component';

@Component({
  selector: 'app-providerdebts',
  templateUrl: './providerdebts.component.html',
  styleUrls: ['./providerdebts.component.scss'],
})
export class ProviderdebtsComponent implements OnInit {
@ViewChild('defaultinput') defaultinput!:IonInput;
@Input() providersent:Providers={};
@ViewChild('payment_content') paymentContent! : ElementRef; 
actualPayment:any={};
posprintoptions:PosPrintingOptions=this.appserv.getDefaultPrinterConfig();
mouvements:StockHistory[]=[];
keptmouvements:StockHistory[]=[];
showprogress=false;
shouldrefresh=false;
search:any;
  constructor(public appserv:AppservicesService, private providerserv: ProvidersService) { }

  ngOnInit() {
    this.getallmouvements();
  }


  ionViewDidEnter(){
    this.defaultinput.setFocus();
  }

  closemodal(){
    if (this.shouldrefresh) {
      this.appserv.modalCtrl.dismiss(this.actualPayment,"edited");
    }else{
     this.appserv.closemodal(); 
    }
  }
  getallmouvements(){
    this.showprogress=true;
    this.providerserv.getdebts(this.providersent).subscribe(
      response=>{
        this.showprogress=false;
        this.mouvements=response.data;
        this.keptmouvements=response.data;
      },error=>{
        this.showprogress=false;
        this.appserv.presentToast(`Impossible de charger l'historique des mouvements de stock pour le fournisseur`,'danger');
      });
  }

  async paymentsdebt(stockhistory:StockHistory){
     
      if(stockhistory.solddebts===0){
        this.appserv.presentToast(`La dette du fournisseur est déjà payée.Merci pour votre bonne foi.`,'secondary');
      }else{
        const modal = await this.appserv.modalCtrl.create({
          component:TipquantityComponent,
          initialBreakpoint:0.25,
          breakpoints:[0, 0.25, 0.5, 0.75,1],
          cssClass:'modal-border-radius-20',
          componentProps:{'title':`Entrer le montant à payer`,numbersent:stockhistory.solddebts,showdateinput:true}
        });
    
        modal.present();
    
        const {data,role} = await modal.onWillDismiss();
    
        if(role=='edited' && data.amount && data.amount>0){
          if(data.amount>stockhistory.solddebts){
            this.appserv.presentToast(`Montant payé supérieur au solde de la dette`,'warning');
          }else{
            if (this.appserv.isMyDeviceConnected()) {
                const object ={done_by:this.appserv.getactualuser().id,provider_id:stockhistory.provider_id,stock_history_id:stockhistory.id,enterprise_id:this.appserv.getactualEse().id,status:'pending',note:'',amount:data.amount,done_at:data.date_operation};
                this.showprogress=true;
            this.providerserv.debtpayment(object).subscribe(
              response=>{
                this.showprogress=false;
                if (response.message==="success" && response.status===200) {
                  this.appserv.presentToast(`Paiement facture de ${response.data.amount} ${this.appserv.getDefaultmoney().abreviation} effectué avec succès`,'success');
                  stockhistory.solddebts=stockhistory.total-response.data.amount;
                  stockhistory.totaladvances=stockhistory.totaladvances+response.data.amount;
                  this.printPayment(response.data);
                  this.shouldrefresh=true;
                }
              },
              error=>{
                this.showprogress=false;
                this.appserv.presentToast("Une erreur est survenue lors du paiement de la dette","warning");
              });
            }
          }
        }
      }
     
    }

    async printPayment(payment: any){
      const alert = await this.appserv.alertctrl.create({
        header:`Impréssion`,
        subHeader:`Preuve de paiement`,
        mode:'ios',
        translucent:true,
        message:'Voulez-vous imprimer une preuve de paiement?',
        buttons:[
          {text:'Non',role:'cancel'},
          {text:'Oui',handler:async ()=> {
                const modal = await this.appserv.modalCtrl.create({
                    component:PrintproviderpayementComponent,
                    componentProps:{actualPayment:payment,duplicata:false},
                    cssClass:'modal-border-radius-20'
                });
                modal.present();   
          },}
        ]
      });
      alert.present();
    }
}
