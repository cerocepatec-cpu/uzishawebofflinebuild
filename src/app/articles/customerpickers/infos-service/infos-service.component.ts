import { Component, OnInit, Input } from '@angular/core';
import { Articles } from '../../../interfaces/articles';
import { AppservicesService } from '../../../services/appservices.service';
import { PricesCategories } from 'src/app/interfaces/pricescategories';
import { StockHistory } from 'src/app/interfaces/stockhistory';
import { ArticlesService } from 'src/app/services/articles.service';
import { EditserviceComponent } from 'src/app/articles/editservice/editservice.component';
import { CategoriesArticle } from 'src/app/interfaces/cagoriesarticles';
import { UnitofMeasure } from '../../../interfaces/unitofmeasure';
import { StockService } from 'src/app/services/stock.service';
import { StockhistoryproviderComponent } from 'src/app/providers/stockhistoryprovider/stockhistoryprovider.component';

@Component({
  selector: 'app-infos-service',
  templateUrl: './infos-service.component.html',
  styleUrls: ['./infos-service.component.scss'],
})
export class InfosServiceComponent implements OnInit {
@Input() servicesent: Articles={};
@Input() listcategories: CategoriesArticle[]=[];
@Input() listunitofmeasure: UnitofMeasure[]=[];
listpricing: PricesCategories[]=[];
servicename="article";
showprogress=false;
mouvements:StockHistory[]=[];
keptmouvements:StockHistory[]=[];
filtercriteria="all";
period:any;
  constructor(public appserv: AppservicesService, private articleserv: ArticlesService,private stockserv: StockService) { }

  ngOnInit() {
    if(this.servicesent.service.type===2){
      this.servicename='service';
    }
    this.listpricing=this.servicesent.prices;
  }

  ionViewDidEnter(){
    //this.financialsummarybyservice();
    //this.getmouvements();
  }

  financialsummarybyservice(){
    this.articleserv.financialsummarybyservice({service_id:this.servicesent.service.id}).subscribe(
      response=>{
        if (response.message==="success" && response.status===200) {
          this.servicesent.cash=response.data.cash;
          this.servicesent.debts=response.data.debts;
          this.servicesent.advances=response.data.advances;
          this.servicesent.sold=response.data.sold;
          this.servicesent.totalstockprovided=response.data.totalstockprovided;
          this.servicesent.totalca=response.data.totalca;
        }
        console.log('response from financial summary',response);
      },
      error=>{
        this.appserv.presentToast("Impossible de recuperer les cumuls.","danger");
      });
  }

  closemodal(){
    this.appserv.modalCtrl.dismiss();
  }

  getmouvements(){
    this.articleserv.periodicstockhistory({criteria:"monthly",service_id:this.servicesent.service.id}).subscribe(
      response=>{
        console.log('periodicity data',response);
        if (response.message==="success" && response.status===200) {
          this.period=response.period;
          this.mouvements=response.data;
          this.keptmouvements=response.data;
        }
        // this.mouvements=data;
      },
      error=>{
        //console.log(error);
        this.appserv.presentToast(`Erreur lors de la recuperation de l'historique des mouvements stock`,'warning');
      }
    );
  }

  async reportsales(){
    const modal=this.articleserv.reportsales(this.servicesent);
    (await modal).present();
  }
  async printgeneraldetail(){
    this.articleserv.generaldetail(this.servicesent);
  }

  async deleteproduct(){
    const alert = this.appserv.alertctrl.create({
      header:'Suppresion',
      message:'Confirmez-vous cette suppression?',
      mode:'ios',
      translucent:true,
      buttons:[
        {text:"Non",role:'cancel'},
        {text:"Oui",handler:async ()=>{
          this.showprogress=true;
          this.articleserv.deleteonearticle(this.servicesent.service).subscribe(
            data=>{
              this.showprogress=false;
              this.appserv.presentToast(`${this.servicename} ${this.servicesent.service.name} supprimé avec succès`,'success');
              this.appserv.modalCtrl.dismiss(this.servicesent,'deleted');
            },error=>{
              this.showprogress=false;
              this.appserv.presentToast(`Impossible de supprimer ${this.servicename==='article'?'l\''+this.servicename:'le '+this.servicename}`,'danger');
            }
          )
        }}
      ]
    });

    (await alert).present();
  }

  async payments(){

  }

  async debts(){}
  async gotoedit(){
     const modal = await this.appserv.modalCtrl.create({
      component:EditserviceComponent,
      componentProps:{'article':this.servicesent,'listcategories':this.listcategories,'listunitofmeasure':this.listunitofmeasure}
     });
     modal.present();

     const {data,role}= await modal.onWillDismiss();
      if(role=='edited'){
      this.servicesent.service.name=data.service.name;
      this.servicesent.service.description=data.service.description;
      this.servicesent.service.category_name=data.service.category_name;
      this.servicesent.service.uom_symbol=data.service.uom_symbol;
      this.servicesent.service.uom_abreviation=data.service.uom_abreviation;
      this.servicesent.service.available_qte=data.service.available_qte;
      this.servicesent.service.type=data.service.type;
    }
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

    filtermouvementsbytype(criteria:any){
      switch (criteria) {
        case 'cash':
          this.mouvements=this.keptmouvements.filter(h=>h.type_approvement==='cash');
          break; 
        case 'credit':
          this.mouvements=this.keptmouvements.filter(h=>h.type_approvement==='credit');
          break; 
        case 'all':
          this.mouvements=this.keptmouvements;
          break;
      
        default:
          break;
      }
    }

    handlefilterchange($event){
      switch ($event.detail.value) {
        case 'entry':
          this.mouvements=this.keptmouvements.filter(h=>h.type==='entry');
          break; 
        case 'withdraw':
          this.mouvements=this.keptmouvements.filter(h=>h.type==='withdraw');
          break; 
        case 'all':
          this.mouvements=this.keptmouvements;
          break;
      
        default:
          break;
      }
    }
}
