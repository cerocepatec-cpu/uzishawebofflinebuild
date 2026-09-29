import { ArticlesService } from 'src/app/services/articles.service';
import { Articles } from './../../interfaces/articles';
import { Component, OnInit } from '@angular/core';
import { AppservicesService } from '../../services/appservices.service';
import { PrintinventoryComponent } from 'src/app/module/uzisha/stock/inventory/printinventory/printinventory.component';
import { DepositsService } from 'src/app/services/deposits.service';
import { articlePaginator } from 'src/app/interfaces/articlespaginator';
import { PaginationOptions } from 'swiper/types/modules/pagination';

@Component({
  selector: 'app-inventory',
  templateUrl: './inventory.component.html',
  styleUrls: ['./inventory.component.scss'],
})
export class InventoryComponent implements OnInit {
  search: any;
  listarticles: any[]=[];
  keptlistarticles: any[]=[];
  showprogress=false;
  inventory: Articles []=[];

  constructor(public appserv: AppservicesService, private articleserv: ArticlesService,private depositserv: DepositsService) { }

  ngOnInit() {
    this.getlistdeposits();
  }

  async print(){
    const modal = await this.appserv.modalCtrl.create({
      component:PrintinventoryComponent,
      componentProps:{'listarticles':this.listarticles,'datefiltered':this.appserv.today},
      cssClass:'modal-border-radius-20'
    });
    modal.present();
  }

  async exportExcel(){
      let subtitle='';
      let data =[];
      subtitle=`Inventaire en la date du ${this.appserv.frdate(this.appserv.today)}`;
      data.push(['N°','Produit','Description','Quantite']);
    this.listarticles.forEach(depot =>{
        data.push([depot.deposit.name]);
        let index=0;
        depot.services.forEach(article => {
          index=index+1;
          const obj =[
            index,
            article.service.name,
            article.service.description,
            article.service.available_qte!==null?article.service.available_qte:'0'+' ('+article.service.uom_symbol+')',
          ];
          data.push(obj);
        });
    });
  
    this.appserv.exportInToExcel(data,'csv','stock_inventory');
  }




  getnexpagesdepositartlces = async (url: string,deposit) =>{
    let response = await fetch(`${url}`);
    let responseData = await response.json();
    let services =responseData.data;
    if (responseData.next_page_url) {
      return services.concat(await this.getnexpagesdepositartlces (responseData.next_page_url,deposit));
    }else{
      deposit.inloading=false;
      return services;
    }
  }


  async getlistdeposits(){
     this.listarticles=[];
    this.showprogress=true;
    //getting list of deposits on the API
    this.depositserv.forASpecifUser({user_id:this.appserv.actualUser.id}).subscribe(
      async data=>{
        this.showprogress=false;
        if(data.length>0){
          data.forEach(deposit => {
              this.listarticles.push({deposit:deposit,services:[]});
          });
          this.gettingDepositsDetails();
        }
      },
      error=>{
        this.showprogress=false;
          this.appserv.presentToast("Erreur lors de la récupération de la liste des dépôts","warning");
      });
  }
  deletefilter(){
    this.listarticles.map(d=>d.selected=false);
  }

  filterbydeposits(deposit){
    // this.listarticles.map(d=>d.selected=false);
    this.listarticles.forEach(element => {
      element.selected=true;
    });
    deposit.selected=false;
    // console.log(deposit);
  }

  async gettingDepositsDetails(){
    this.showprogress=true;
    if(this.listarticles.length>0){
      let counter = this.listarticles.length;
      //look for all services for each deposit
      this.listarticles.forEach(actualDeposit => {
          counter = counter -1;
        this.depositserv.articlesdepositpaginate(actualDeposit.deposit.id).subscribe(
          async datadeposit=>{
            actualDeposit.services=datadeposit.data;
            if (datadeposit.next_page_url) {
              actualDeposit.inloading=true;
              try{
                const url = `${datadeposit.next_page_url}`;
                actualDeposit.services=datadeposit.data.concat( await this.getnexpagesdepositartlces(url,actualDeposit));
              }catch(err){
                console.error(err.message);
              }
            }else{
              actualDeposit.services=datadeposit.data;
              actualDeposit.inloading=false;
            }
          },
          error=>{
            this.appserv.presentToast("Nous avons connu un problème en voulant récupérer les produits du dépôt " + actualDeposit.name,"warning");
          });
          if (counter===0) {
            this.showprogress=false;
          }
      });
    }
  }
}
