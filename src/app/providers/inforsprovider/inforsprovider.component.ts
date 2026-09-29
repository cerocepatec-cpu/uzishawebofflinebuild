import { PrintgeneralsituationComponent } from './../printgeneralsituation/printgeneralsituation.component';
import { Component, OnInit, Input } from '@angular/core';
import { AppservicesService } from '../../services/appservices.service';
import { Providers } from 'src/app/interfaces/providers';
import { EditproviderComponent } from '../editprovider/editprovider.component';
import { ProvidersService } from 'src/app/services/providers.service';
import { StockHistory } from '../../interfaces/stockhistory';
import { StockhistoryproviderComponent } from '../stockhistoryprovider/stockhistoryprovider.component';
import { ProviderdebtsComponent } from 'src/app/providerdebts/providerdebts.component';
import { ProviderpayementslistComponent } from 'src/app/providerpayementslist/providerpayementslist.component';

@Component({
  selector: 'app-inforsprovider',
  templateUrl: './inforsprovider.component.html',
  styleUrls: ['./inforsprovider.component.scss'],
})
export class InforsproviderComponent implements OnInit {
@Input() providersent:Providers={};
mouvements:StockHistory[]=[];
keptmouvements:StockHistory[]=[];
showprogress=false;
filtercriteria='all';
shouldrefresh=false;
period:any;

constructor(public appserv: AppservicesService, private providerserv: ProvidersService) { }

  ngOnInit() {
    this.getallmouvements();
  }

  closemodal(){
    if (this.shouldrefresh) {
      this.appserv.modalCtrl.dismiss(this.providersent,"edited");
    }else{
     this.appserv.closemodal(); 
    }
  }
  async gotoedit(){
    const modal = await this.appserv.modalCtrl.create({
      component:EditproviderComponent,
      componentProps:{'providersent':this.providersent},
      cssClass:"modal-border-radius-20"
    });
    modal.present();
    const {data,role} = await modal.onWillDismiss();
    if (role==="edited") {
      this.shouldrefresh=true;
    }
  }

  handlefilterchange($event){
    switch ($event.detail.value) {
      case 'cash':
        this.mouvements=this.keptmouvements.filter(h=>h.type_approvement==='cash');
        break; 
      case 'debt':
        this.mouvements=this.keptmouvements.filter(h=>h.type_approvement==='credit');
        break; 
      case 'all':
        this.mouvements=this.keptmouvements;
        break;
    
      default:
        break;
    }
  }

  getallmouvements(){
    this.showprogress=true;
    this.providerserv.periodicstockhistory({criteria:'monthly',provider_id:this.providersent.id}).subscribe(
      response=>{
        console.log("monthly stock",response);
        this.showprogress=false;
        if (response.message==="success" && response.status===200) {
          this.mouvements=response.data;
          this.keptmouvements=response.data;
          this.period=response.period;
        }

        if (response.message==="error") {
          this.appserv.presentToast(`Impossible de charger l'historique des mouvements. ${response.error}`,'danger');
        }
        
      },error=>{
        this.showprogress=false;
        this.appserv.presentToast(`Impossible de charger l'historique des mouvements de stock pour le fournisseur`,'danger');
      }
    );
  }
  async deleteprvider(){
      const alert = await this.appserv.alertctrl.create({
        header:'Suppréssion',
        subHeader:`${this.providersent.providerName}`,
        mode:'ios',
        translucent:true,
        message:`Voulez-vous vraiment supprimer ce fournisseur? `,
        buttons:[
          {text:'Non',role:'cancel'},
          {text:'Oui',handler: async ()=> {
            this.showprogress=true;
            this.providerserv.deleteoneprovider(this.providersent).subscribe(
              (data:any)=>{
                this.showprogress=false;
                if(data>0){
                  this.appserv.presentToast(`Suppression effectuée avec succès`,'success');
                  this.appserv.modalCtrl.dismiss(this.providersent,'deleted');
                }else{
                  this.appserv.presentToast(`Opération echouée:`,'warning');
                }
              },
              error=>{
                //console.log(error);
                this.showprogress=false;
                this.appserv.presentToast(`Suppression impossible`,'danger');
              }
            );
          },}
        ]
      });
      alert.present();
  }

  async printgeneraldetail(){
    const modal = await this.appserv.modalCtrl.create({
      component:PrintgeneralsituationComponent,
      componentProps:{providersent:this.providersent,mouvements:this.mouvements},
      cssClass:"modal-border-radius-20"
    });
    modal.present();
  }

  async debts(){
    const modal = await this.appserv.modalCtrl.create({
      component:ProviderdebtsComponent,
      componentProps:{providersent:this.providersent},
      cssClass:'modal-border-radius-20'
    });
    modal.present();
    const {data,role} = await modal.onWillDismiss();
    if (data==="edited") {
      this.shouldrefresh=true;
    }
  } 
  
  async payments(){
    const modal = await this.appserv.modalCtrl.create({
      component:ProviderpayementslistComponent,
      componentProps:{providersent:this.providersent},
      cssClass:'modal-border-radius-20'
    });
    modal.present();
  }

  async modalstockhistory(datatosend: any){
    const modal = await this.appserv.modalCtrl.create({
      component:StockhistoryproviderComponent,
      componentProps:{'mouvements':datatosend},
      cssClass:"modal-border-radius-20"
    });
    modal.present();
  }

  async gotostockhistory(){
    this.modalstockhistory(this.mouvements);
  }
}
