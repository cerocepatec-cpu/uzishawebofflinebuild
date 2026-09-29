import { Component, OnInit,ViewChild } from '@angular/core';
import { IonInput } from '@ionic/angular';
import { Providers } from '../interfaces/providers';
import { AppservicesService } from '../services/appservices.service';
import { ProvidersService } from '../services/providers.service';
import { InforsproviderComponent } from '../providers/inforsprovider/inforsprovider.component';
import { PrintprovidersfinancesComponent } from '../printprovidersfinances/printprovidersfinances.component';

@Component({
  selector: 'app-situationproviders',
  templateUrl: './situationproviders.component.html',
  styleUrls: ['./situationproviders.component.scss'],
})
export class SituationprovidersComponent implements OnInit {
  @ViewChild('defaultinput') defaultinput!:IonInput;
  keyword:any;
  showprogress=false;
  showcheckbox=false;
  listproviders:Providers[]=[];
  keptproviderslist:Providers[]=[];
  totalcash=0;
  totaldebts=0;
  totaladvances=0;
  totalsold=0;
  totalca=0;

  constructor(public appserv:AppservicesService,private providerserv:ProvidersService) { }

  ngOnInit() {
    this.getproviderslist();
  }

  ionViewDidEnter(){
    this.defaultinput.setFocus();
  }

  async filterlist(criteria:any){
    switch (criteria) {
      case 'all':
        this.listproviders=this.keptproviderslist;
        break;
      case 'debt':
        this.listproviders=this.keptproviderslist.filter(p=>p.debts>0);
        break; 
      case 'cash':
        this.listproviders=this.keptproviderslist.filter(p=>p.cash>0);
        break;  
      case 'payment':
        this.listproviders=this.keptproviderslist.filter(p=>p.advances>0);
        break;
      default:
        break;
    }
  }

  async printsituation(){
    const modal = await this.appserv.modalCtrl.create(
      {
        component:PrintprovidersfinancesComponent,
        componentProps:{
          listproviders:this.listproviders,
          totalcash:this.totalcash,
          totaldebts:this.totaldebts,
          totaladvances:this.totaladvances,
          totalsold:this.totalsold,
          totalca:this.totalca
        },
        cssClass:'modal-border-radius-20',
      });
      modal.present();
  }

  async detailprovider(provider: Providers){
    const modal = await this.appserv.modalCtrl.create(
      {
        component:InforsproviderComponent,
        componentProps:{'providersent':provider},
        cssClass:'modal-border-radius-20',
      });
      modal.present();
      
      const {data,role} = await modal.onWillDismiss();
      if (role==="deleted" || role==="edited" ) {
        this.getproviderslist(); 
      }
  }

  getproviderslist(){
    this.showprogress=true;
    this.providerserv.providersfinancialsituation(this.appserv.getactualEse().id).subscribe(
      response=>{
        this.showprogress=false;
        if (response.message==="success" && response.status===200) {
          this.totalcash=response.totalcash;
          this.totaldebts=response.totaldebts;
          this.totaladvances=response.totaladvances;
          this.totalsold=response.totalsold;
          this.totalca=response.totalca;
          this.listproviders=response.data;
          this.keptproviderslist=response.data;
        }
        
        if (response.message==="error" && response.status===500) {
          this.appserv.presentToast("Impossible de récupérer la situation financière de vos fournisseurs.","warning");
        }
        console.log(response);
      },
      error=>{
        this.showprogress=false;
        this.appserv.presentToast("Impossible de récupérer la situation financière de vos fournisseurs.","warning");
      });
  }

}
