import { Component, OnInit, Input } from '@angular/core';
import * as XLSX from 'xlsx';
import { AppservicesService } from '../services/appservices.service';
import { Articles } from '../interfaces/articles';
import { ArticlesService } from '../services/articles.service';
import { FileSharer } from '@byteowls/capacitor-filesharer';
import { CustomersService } from '../services/customers.service';
import { AccountService } from '../services/account.service';
import { ProvidersService } from '../services/providers.service';

@Component({
  selector: 'app-import',
  templateUrl: './import.component.html',
  styleUrls: ['./import.component.scss'],
})
export class ImportComponent implements OnInit {
@Input() criteria : any;
result :any[]=[];
listcustomers:any;
showprogress=false;
showcheckbox=false;
keyword:any;
showinputfile=true;
articles :Articles[]=[];
unsavedarticles :any[]=[];

  constructor(public providerserv:ProvidersService,public appserv: AppservicesService,private articleserv:ArticlesService, private customerServ: CustomersService, private accountServ: AccountService) { }

  ngOnInit() {}

  async sendresult(){
    
    this.showprogress=true;
    const loading = await this.appserv.loadctrl.create({
      message:'Importation en cours...',
      spinner:'circles',
      mode:'ios',
      translucent:true
    });
    loading.present();
    this.result.forEach((article:any) => {
        const pricing=
        [
          {service_id:0,label:'Prix detail',price:article.prix_detail?article.prix_detail:0,money_id:this.appserv.getDefaultmoney().id,abreviation:this.appserv.getDefaultmoney().abreviation},
          {service_id:0,label:'Prix gros',price:article.prix_gros?article.prix_gros:0,money_id:this.appserv.getDefaultmoney().id,abreviation:this.appserv.getDefaultmoney().abreviation},
          {service_id:0,label:'Prix cassé',price:article.prix_casse?article.prix_casse:0,money_id:this.appserv.getDefaultmoney().id,abreviation:this.appserv.getDefaultmoney().abreviation}
        ];
        article.enterprise_id=this.appserv.getactualuser().enterprise_id;
        article.user_id=this.appserv.getactualuser().id;
        article.pricing=pricing;
        article.type?'':article.type=1;

        this.articleserv.addnewserviceapi(article).subscribe(
          data=>{
            this.articles.push(data);
            this.result=this.result.filter(a=>a=!article);
            if(this.result.length==0){
              this.showprogress=false;
              loading.dismiss();
            }
          },
          error=>{
            this.result=this.result.filter(a=>a=!article);
            if(this.result.length==0){
              this.showprogress=false;
              loading.dismiss();
              this.appserv.presentToast(`Erreur d'importation`,'success');
              this.appserv.modalCtrl.dismiss(this.articles,'added');
              
            }
          }
        );
    });
    
  }

  async sendingdata(){
    if (this.criteria==='customer') {
      this.importCustomers();  
    }else if(this.criteria==='accounts'){
     this.importAccounts();
    }else if(this.criteria==='providers'){
      this.importProviders();
    }
    else{
      this.importServices();
    }
}

async importProviders(){
  console.log('results',this.result);
  let datatosend=[];
  this.showprogress=true;
  const loading = await this.appserv.loadctrl.create({
    message:'Importation en cours...',
    spinner:'circles',
    mode:'ios',
    translucent:true
  });
  loading.present();
  this.result.forEach((provider:any) => {
    provider.created_by_id=this.appserv.getactualuser().id,
    provider.providerName=provider.names,
    provider.adress=provider.adress;
    provider.phone=provider.phone;
    provider.enterprise_id=this.appserv.getactualuser().enterprise_id;
    provider.mail=provider.mail;
    provider.type="physique";
    datatosend.push(provider);
  });

  let object ={data:datatosend};
  //sending data
  this.providerserv.importation(object).subscribe(
    (data:any)=>{
      console.log(data);
      this.showprogress=false;
      loading.dismiss();
      this.appserv.presentToast(`Importation terminée avec succès`,'success');
      this.appserv.modalCtrl.dismiss(data,'added');
    },
    error=>{
      this.showprogress=false;
      loading.dismiss();
      this.appserv.presentToast(`Erreur d'importation sur le serveur`,'danger');
    });
}

async importAccounts(){
  let datatosend=[];
  this.showprogress=true;
  const loading = await this.appserv.loadctrl.create({
    message:'Importation en cours...',
    spinner:'circles',
    mode:'ios',
    translucent:true
  });
  loading.present();
  this.result.forEach((account:any) => {
    account.name=account.name;
    account.description=account.description;
    account.type=account.type?account.type:'gestion';
    account.enterprise_id=this.appserv.getactualuser().enterprise_id;
    account.user_id=this.appserv.getactualuser().id;
    datatosend.push(account);
  });

let object ={data:datatosend};
  //sending data
  this.accountServ.importation(object).subscribe(
    (data:any)=>{
      //console.log(data);
      this.showprogress=false;
      loading.dismiss();
      this.appserv.presentToast(`Importation terminée avec succès`,'success');
      let offlinedata=this.accountServ.getOfflineData();
      data.forEach(element => {
          offlinedata.push(element);
      });
      this.appserv.modalCtrl.dismiss(data,'added');
    },
    error=>{
      this.showprogress=false;
      loading.dismiss();
      this.appserv.presentToast(`Erreur d'importation sur le serveur`,'danger');
    });
}

async importServices(){
  let datatosend=[];
  this.showprogress=true;
  const loading = await this.appserv.loadctrl.create({
    message:'Importation en cours...',
    spinner:'circles',
    mode:'ios',
    translucent:true
  });
  loading.present();
  this.result.forEach((article:any) => {
    const pricing=
    [
      {service_id:0,label:'Prix détail',price:article.prix_detail?article.prix_detail:0,money_id:this.appserv.getDefaultmoney().id,abreviation:this.appserv.getDefaultmoney().abreviation},
      {service_id:0,label:'Prix gros',price:article.prix_gros?article.prix_gros:0,money_id:this.appserv.getDefaultmoney().id,abreviation:this.appserv.getDefaultmoney().abreviation},
      {service_id:0,label:'Prix cassé',price:article.prix_casse?article.prix_casse:0,money_id:this.appserv.getDefaultmoney().id,abreviation:this.appserv.getDefaultmoney().abreviation}
    ];
    article.enterprise_id=this.appserv.getactualuser().enterprise_id;
    article.user_id=this.appserv.getactualuser().id;
    article.pricing=pricing;
    article.type?'':article.type=1;
    datatosend.push(article);
  });

let object ={data:datatosend};
  //sending data
  this.articleserv.importation(object).subscribe(
    data=>{
      //console.log(data);
      this.showprogress=false;
      loading.dismiss();
      this.appserv.presentToast(`Importation terminée avec succès`,'success');
      let offlinedata=this.articleserv.getOfflineData();
      data.forEach(element => {
          offlinedata.push(element);
      });
      this.articleserv.setOfflineData(offlinedata);
      this.appserv.modalCtrl.dismiss(data,'added');
    },
    error=>{
      this.showprogress=false;
      loading.dismiss();
      this.appserv.presentToast(`Erreur d'importation sur le serveur`,'danger');
    });
}

async importCustomers(){
  let datatosend=[];
  this.showprogress=true;
  const loading = await this.appserv.loadctrl.create({
    message:'Importation en cours...',
    spinner:'circles',
    mode:'ios',
    translucent:true
  });
  loading.present();
  this.result.forEach((customer:any) => {
    customer.enterprise_id=this.appserv.getactualuser().enterprise_id;
    customer.user_id=this.appserv.getactualuser().id;
    customer.customerName=customer.names;
    customer.other_contact=customer.contact;
    customer.adress=customer.adress;
    customer.phone=customer.phone;
    customer.mail=customer.mail;
    customer.type="physique";
    customer.sex=customer.sex;
    datatosend.push(customer);
  });
  let object ={data:datatosend};
  //sending data
  this.customerServ.importlist(object).subscribe(
    data=>{
      this.showprogress=false;
      loading.dismiss();
      this.appserv.presentToast(`Importation terminée avec succès`,'success');
      let offlinedata=this.articleserv.getOfflineData();
      data.forEach(element => {
        this.customerServ.addtoSyncingOffline(element);
      });
      this.appserv.modalCtrl.dismiss(data,'added');
    },
    error=>{
      this.showprogress=false;
      loading.dismiss();
      this.appserv.presentToast(`Erreur d'importation sur le serveur`,'danger');
    });
}
  async saveoffline(){
    let count =0;
    this.showprogress=true;
    this.result.forEach((article:any) => {
      count =count+1;
      const object ={
        service: {
          available_qte: article.available_qte,
          category_name: article.category_name,
          uom_name: article.uom_name,
          uom_symbol: article.uom_symbol,
          id: this.result.length+count+1,
          uom_id: article.uom_symbol,
          user_id: this.appserv.getactualuser().id,
          category_id: article.category_id,
          name: article.name,
          description: article.description,
          type: article.type,
          codebar: article.codebar,
          code_manuel: article.code_manuel,
          photo: article.photo,
          point: article.point,
          nbrgros: article.nbrgros,
          bonus_applicable: article.bonus_applicable,
          has_vat: article.has_vat,
          tva: article.tva,
          enterprise_id: this.appserv.getactualEse().id,
          created_at: new Date(),
          updated_at: Date(),
          sync_status:0
        },
        prices: [
          {
            money_name: "Dollars Americains",
            abreviation: "USD",
            id: this.result.length+count+10,
            service_id: this.result.length+count+1,
            label: "Detail",
            price: article.prix_detail?article.prix_detail:0,
            money_id: 1,
            principal: 1,
            created_at: Date(),
            updated_at: Date(),
            sync_status:0
          },
          {
            money_name: "Dollars Americains",
            abreviation: "USD",
            id: this.result.length+count+20,
            service_id:this.result.length+count+1,
            label:'Prix gros',
            price:article.prix_gros?article.prix_gros:0,
            money_id:1,
            principal: 0,
            created_at: Date(),
            updated_at: Date()
          },
          {
            money_name: "Dollars Americains",
            abreviation: "USD",
            id: this.result.length+count+30,
            service_id:this.result.length+count+1,
            label:'Prix cassé',
            price:article.prix_casse?article.prix_casse:0,
            money_id:1,
            principal: 0,
            created_at: Date(),
            updated_at: Date()
          }
        ]
      };

        this.articleserv.savearticleoffline(object);
        this.articles.push(object);
        this.result=this.result.filter(a=>a=!article);
            if(this.result.length==0){
              this.showprogress=false;
              this.appserv.modalCtrl.dismiss(this.articles,'added');
              this.appserv.presentToast(`Importation terminée avec succès`,'success');
            }
      });
  }

  fileadding(event:any){
    this.showprogress=true;
    let file =event.target.files[0];
    let filereader = new FileReader();

    filereader.readAsBinaryString(file);
    filereader.onload = (ev)=>{
      var workBook = XLSX.read(filereader.result,{type:'binary'});
      var sheetNames = workBook.SheetNames;
      this.result =XLSX.utils.sheet_to_json(workBook.Sheets[sheetNames[0]]);
      this.showprogress=false;
      this.showinputfile=false;
    }
  }

  restelist(){
    this.result=[];
    this.showinputfile=!this.showinputfile;
  }
  removefromlist(article:any){
    this.result=this.result.filter(a=>a!=article);
  }

  removeAccountFromList(account: any){
    this.result=this.result.filter(a=>a!=account);
  }
  async articlemenu(article:any){

  }

  async importingModel(){
    let fileUrl :any;
    this.criteria==='customer'?fileUrl='./assets/csvmodels/customer_model.csv':this.criteria==='accounts'?fileUrl='./assets/csvmodels/accounts.csv':fileUrl='./assets/csvmodels/services.csv';
    this.showprogress=true;
    this.appserv.http.get(fileUrl,{responseType:'blob'}).subscribe(
      res => {
        this.showprogress=false;
        const reader = new FileReader();
        reader.onloadend = ()=>{
          const result = reader.result as string;
          const base64 = result.split(',')[1];
            FileSharer.share({
              filename:this.criteria==='customer'?fileUrl='customer_model.csv':this.criteria==='accounts'?fileUrl='accounts_model.csv':'products_model.csv',
              base64Data:base64,
              contentType:'application/csv'
            });
        }
        reader.readAsDataURL(res);
      },
      error=>{
        this.showprogress=false;
        //console.log(error);
        this.appserv.presentToast(`Une erreur est survenue lors du téléchargement du modèle`,`danger`);
      });
  }
}
