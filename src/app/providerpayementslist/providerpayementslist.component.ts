import { Component, OnInit,Input,ViewChild } from '@angular/core';
import { AppservicesService } from '../services/appservices.service';
import { Providers } from '../interfaces/providers';
import { IonInput } from '@ionic/angular';
import { ProvidersService } from '../services/providers.service';
import { PrintproviderpayementComponent } from '../printproviderpayement/printproviderpayement.component';

@Component({
  selector: 'app-providerpayementslist',
  templateUrl: './providerpayementslist.component.html',
  styleUrls: ['./providerpayementslist.component.scss'],
})
export class ProviderpayementslistComponent implements OnInit {
@Input() providersent:Providers={};
@ViewChild('defaultinput') defaultinput:IonInput;
showprogress=false;
mouvements:any[]=[];
search:any;

  constructor(public appserv:AppservicesService,private providerserv:ProvidersService) { }

  ngOnInit() {
    this.getpaymentslist();
  }

  ionViewDidEnter(){
    this.defaultinput.setFocus();
  }

  async printpayment(mouv:any){
    const modal = await this.appserv.modalCtrl.create({
          component:PrintproviderpayementComponent,
          componentProps:{actualPayment:mouv,duplicata:true},
          cssClass:'modal-border-radius-20'
        });
        modal.present();
  }

  getpaymentslist(){
    this.showprogress=true;
    this.providerserv.getpayementslist(this.providersent).subscribe(
      response=>{
        this.showprogress=false;
        if (response.message==="success" && response.status===200) {
          this.mouvements=response.data;
        }
        console.log('list payments',response);
      },
      error=>{
        this.showprogress=false;
        this.appserv.presentToast("Une erreur est survenue lors de la recupération des paiements sur le serveur.Veuillez réessayer svp!","danger");
      });
  }

}
