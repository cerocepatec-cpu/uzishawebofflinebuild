import { SelectmoneyComponent } from './../../selectmoney/selectmoney.component';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { CategoriesArticle } from 'src/app/interfaces/cagoriesarticles';
import { UnitofMeasure } from 'src/app/interfaces/unitofmeasure';
import { AppservicesService } from '../../services/appservices.service';
import { FormBuilder, Validators, FormArray } from '@angular/forms';
import { NewcategoryComponent } from '../newcategory/newcategory.component';
import { NewunitofmeasureComponent } from '../newunitofmeasure/newunitofmeasure.component';
import { PricesCategories } from 'src/app/interfaces/pricescategories';
import { Money } from 'src/app/interfaces/money';
import { NewpricecategorieComponent } from '../newpricecategorie/newpricecategorie.component';
import { EditpricecategoryComponent } from '../editpricecategory/editpricecategory.component';
import { Users } from '../../interfaces/users';
import { ArticlesService } from 'src/app/services/articles.service';
import { MoneyService } from 'src/app/services/money.service';
import { Deposits } from 'src/app/interfaces/deposit';
// import { DepositpickerComponent } from '../depositpicker/depositpicker.component';
import { DepositpickerComponent } from 'src/app/articles/depositpicker/depositpicker.component';
import { Articles } from 'src/app/interfaces/articles';
import { IonInput } from '@ionic/angular';

@Component({
  selector: 'app-newservice',
  templateUrl: './newservice.component.html',
  styleUrls: ['./newservice.component.scss'],
})
export class NewserviceComponent implements OnInit {
@ViewChild('defaultinput') defaultinput! : IonInput;
@Input()   listcategories: CategoriesArticle[]=[];
@Input() listunitofmeasure: UnitofMeasure[]=[];
@Input() keyword: any;
listpricing: PricesCategories[]=[];
listmoney: Money[]=[];
actualmoney:Money={};
actualdeposit:Deposits={};
price=0;
label='';
money_id=0;
actualuser:Users={};
showcategorisationbloc=false;
showdeposit=false;
  newserviceform=this.formbuild.group({
    uom_id: [],
    user_id:[1],
    category_id:[],
    name: ['',Validators.required],
    description:[],
    type:[1],
    codebar:[],
    code_manuel:[],
    photo: [],
    point:[],
    deposit_id:[],
    nbrgros:[],
    bonus_applicable:[],
    has_vat: [],
    available_qte:[],
    category_name:[],
    uom_name:[],
    uom_symbo:[],
    enterprise_id:[0],
    pricing:this.formbuild.array([]),
    status:['available'],
    service_usage:['selling'],
    purchase_cost:[]
  });

  servicename='article';
  showcreatingprogress=false;
  showpricingbloc=false;
  showothersinfosbloc=false;
  // defaultavatar=this.appserv.defaultavatar;
  listservices: Articles[]=[];
  multiple=false;

  constructor(private moneyserv:MoneyService,private appserv : AppservicesService,private formbuild: FormBuilder, private articleserv:ArticlesService) { }

  ngOnInit() {
    this.gettingmoneys();
    this.actualuser=this.appserv.getactualuser();
    if (this.keyword) {
      this.newserviceform.patchValue({
        name:this.keyword
      });
    }
  }

  ionViewDidEnter(){
    this.defaultinput.setFocus();
  }

  vatchange($event:any){
    console.log($event);
  }
  availableQtyInspectChange($event:any){
    if($event.detail.value>0){
      this.showdeposit=true;
    }else{
      this.showdeposit=false;
    }
  }

  resetForm(){
    this.newserviceform.reset();
    this.newserviceform.patchValue({
      type:1,
      pricing:[]
    });
    this.listpricing=[];
  }
  
  async depositpicker(){
      const modal = await this.appserv.modalCtrl.create({
        component:DepositpickerComponent,
        cssClass:'modal-border-radius-20'
      });
    modal.present();
    const {data,role} = await modal.onWillDismiss();
    if(role=='selected'){
      this.actualdeposit=data;
    }
  }

  closemodal(){
    if (this.listservices.length>0) {
      this.appserv.modalCtrl.dismiss(this.listservices,'multiple')
    }else{
      this.appserv.closemodal();
    }
  }

  get pricing(){
    return this.newserviceform.get('pricing') as FormArray;
  }

  addpricing(data:any){
    this.pricing.push(this.formbuild.control(data));
  }

  deletepricing(pricing: PricesCategories){
    this.listpricing=this.listpricing.filter(pc=>pc!=pricing);
  }

  async editpricing(pricing: PricesCategories){

    const actionsheet = this.appserv.actionsheetctrl.create({
      header:'Voulez-vous?',
      mode:'ios',
      translucent:true,
      buttons:[
        {text:'Annuler',role:'cancel'},
        {
          text:'Appliquer comme prix principal?',
          handler:async ()=>{
            this.listpricing.forEach(element => {
              element.principal=0;
            });

            pricing.principal=1;
          }
        },
        {
          text:'Modifier',
          handler: async ()=>{
            this.editnewpricing(pricing);
          }
        }
      ]
    });
    (await actionsheet).present();

    }

    async editnewpricing(pricing: PricesCategories){

      const modal = await this.appserv.modalCtrl.create({
        component:EditpricecategoryComponent,
        componentProps:{'pricing':pricing},
        initialBreakpoint:0.30,
        breakpoints:[0, 0.25,0.30,0.5, 0.75]
      });
      modal.present();

      const {data,role}= await modal.onWillDismiss();
      if(role=='edited'){
        pricing.label=data.label;
        pricing.abreviation=data.abreviation;
        pricing.price=data.price;
        pricing.principal=data.principal;
        pricing.money_id=data.money_id;
      }

    }
  async gettingmoneys(){

    this.moneyserv.getlistmonnaiesapi(this.appserv.getactualuser().enterprise_id).subscribe(
      data=>{
        this.listmoney=data;
         //save to local storage
         localStorage.setItem('moneys',JSON.stringify(data));
        this.actualmoney=this.listmoney.filter(m=>m.principal===1)[0];
      },
      error=>{
         //taking for local storage
         const records = localStorage.getItem('moneys');
         if (records !== null) {
           this.listmoney = JSON.parse(records);
           this.actualmoney=this.listmoney.filter(m=>m.principal===1)[0];
         }
      }
    );
  }

  async changemoney(){

    const modal = await this.appserv.modalCtrl.create({
      component:SelectmoneyComponent,
      componentProps:{'listmoney':this.listmoney},
      initialBreakpoint:0.30,
      breakpoints:[0, 0.25,0.30,0.5, 0.75]
    });
    modal.present();

    const {data,role}= await modal.onWillDismiss();
    if(role=='selected'){
      this.actualmoney=data;
    }
  }

  async addnewpricecategory(){

    const modal = await this.appserv.modalCtrl.create({
      component:NewpricecategorieComponent,
      cssClass:'modal-border-radius-20'
    });
    modal.present();

    const {data,role}= await modal.onWillDismiss();
    if(role=='added'){
      data.forEach((pricing:any)=> {
        this.listpricing.push(pricing);
        this.addpricing(pricing);
      });
    }
  }

  async handleChange($event:any){
    // console.log('category changed',$event);
  }
  async newcategory(){
    const modal = await this.appserv.modalCtrl.create(
      {
        component:NewcategoryComponent,
        componentProps:{'listcategories':this.listcategories},
        cssClass:'modal-border-radius-20'
      });
      modal.present();

      const {data,role}= await modal.onWillDismiss();
      if(role=='added'){
        // console.log('category added',data);
        this.listcategories.unshift(data);
        this.newserviceform.patchValue({
          category_id:data.category.id
        });
        // console.log('service to add',this.newserviceform.value);
      }
  }

  async newunitofmeasure(){
    const modal = await this.appserv.modalCtrl.create(
      {
        component:NewunitofmeasureComponent,
        componentProps:{'listunitofmeasures':this.listunitofmeasure},
        cssClass:'modal-border-radius-20'
      });
      modal.present();

      const {data,role}= await modal.onWillDismiss();
      if(role=='added'){
        this.listunitofmeasure.unshift(data);
      }
  }

  async addnewservicenext(){
    this.showcreatingprogress=true;
    this.newserviceform.patchValue({
      enterprise_id:this.actualuser.enterprise_id,
      user_id:this.actualuser.id,
      deposit_id:this.actualdeposit.id
    });
    this.articleserv.addnewserviceapi(this.newserviceform.value).subscribe(
      data=>{
        this.showcreatingprogress=false;
        this.appserv.presentToast(`${this.servicename} ajouté avec succès`,'success');
         //taking for local storage
        this.articleserv.savearticleoffline(data);
        this.listservices.push(data);
        this.resetForm();
        this.multiple=true;
      },
      error=>{
        // console.log(error);
        this.showcreatingprogress=false;
        this.appserv.presentToast(`Erreur d'enregistrement. Verifier votre connexion`,'danger');
      }
    );
  }
  async addnewservice(criteria:string){
    this.showcreatingprogress=true;
    this.newserviceform.patchValue({
      enterprise_id:this.actualuser.enterprise_id,
      user_id:this.actualuser.id,
      deposit_id:this.actualdeposit.id
    });
    
    if (this.appserv.isMyDeviceConnected()) {
      this.articleserv.addnewserviceapi(this.newserviceform.value).subscribe(
        data=>{
          this.showcreatingprogress=false;
          this.appserv.presentToast(`${this.servicename} ajouté avec succès`,'success');
           //taking for local storage
          this.articleserv.savearticleoffline(data);
          if (criteria==='save_only') {
            this.appserv.modalCtrl.dismiss(data,'added');
          } else {
            this.listservices.unshift(data);
          }
         
          this.resetForm();
        },
        error=>{
          // console.log(error);
          this.showcreatingprogress=false;
          this.appserv.presentToast(`Erreur d'enregistrement. Vérifier votre connexion`,'danger');
        });
    } else {
      this.appserv.presentToast("Connexion requise pour cette action","warning");
    }
  
  }

}
