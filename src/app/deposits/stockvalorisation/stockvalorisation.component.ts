import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { AppservicesService } from '../../services/appservices.service';
import { Deposits } from 'src/app/interfaces/deposit';
import { DepositsService } from 'src/app/services/deposits.service';
import { IonInput } from '@ionic/angular';

@Component({
  selector: 'app-stockvalorisation',
  templateUrl: './stockvalorisation.component.html',
  styleUrls: ['./stockvalorisation.component.scss'],
})
export class StockvalorisationComponent implements OnInit {
  @ViewChild('defaultinput') defaultinput! : IonInput;
  @ViewChild('defaultinput2') defaultinput2! : IonInput;
  @Input() depositsent: Deposits={};
  @Input() alldeposits: boolean;
  showprogress=false;
  inventory: any []=[];
  totalgeneral=0;
  search:any;
  listdeposits:Deposits[]=[];

  constructor(public appserv: AppservicesService, private depositserv: DepositsService) { }
  ngOnInit() {
    if (!this.alldeposits) {
      this.getlistarticles();
    }

    if (this.alldeposits) {
      this.getallstockvaluation();
    }
   
  }

  ionViewDidEnter(){
    if (!this.alldeposits) {
      this.defaultinput.setFocus();
    }

    if (this.alldeposits) {
      this.defaultinput2.setFocus();
    }
  }

  totalgenerate(){
    this.totalgeneral=0;
    this.inventory.forEach(article => {
      this.totalgeneral +=article.prices[0].price * article.service.available_qte;
    });
  }

  getlistarticles(){
    this.showprogress=true;
    this.depositserv.articlesdepositpaginate(this.depositsent.id).subscribe(
      async datadeposit=>{
        this.inventory=datadeposit.data;
        if (datadeposit.next_page_url) {
            this.showprogress=true;
          try{
            const url = `${datadeposit.next_page_url}`;
            this.inventory=datadeposit.data.concat( await this.getnexpagesdepositartlces(url));
            this.totalgenerate();
          }catch(err){
            console.error(err.message);
          }
        }else{
          this.inventory=datadeposit.data;
          this.showprogress=false;
        }

        this.totalgenerate();
      },
      error=>{
        this.appserv.presentToast("Nous avons connu un problème en voulant récupérer les produits du dépôt " + this.depositsent.name,"warning");
      });
      
      this.totalgenerate();
   }  
   
   getallstockvaluation(){
    this.showprogress=true;
    this.depositserv.getallstockvaluation({user_id:this.appserv.getactualuser().id}).subscribe(
      response=>{
        this.showprogress=false;
        if (response.message==="success" && response.status===200) {
          this.totalgeneral=response.totalgeneral;
          this.listdeposits=response.deposits;
        }
        
        if (response.message==="error" && response.status===500) {
          this.appserv.presentToast("Impossible de récupérer la valeur du stock général de vos dépôts.","warning");
        }
        console.log(response);
      },
      error=>{
        this.showprogress=false;
        this.appserv.presentToast("Impossible de récupérer la valeur du stock général de vos dépôts.","warning");
      });
   }

   getnexpagesdepositartlces = async (url: string) =>{
    let response = await fetch(`${url}`);
    let responseData = await response.json();
    let services =responseData.data;
 
    if (responseData.next_page_url) {
      return services.concat(await this.getnexpagesdepositartlces (responseData.next_page_url));
    }else{
      this.totalgenerate();
      this.showprogress=false;
      return services;
    }
  }

}
