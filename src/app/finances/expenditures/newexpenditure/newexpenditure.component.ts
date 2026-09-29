import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { AccountpickerComponent } from 'src/app/accounts/accountpicker/accountpicker.component';
import { Accounts } from 'src/app/interfaces/accounts';
import { AppservicesService } from 'src/app/services/appservices.service';
import { ExpendituresService } from 'src/app/services/expenditures.service';
import { OthersentriesService } from '../../../services/othersentries.service';
import { Money } from 'src/app/interfaces/money';
import { SelectmoneyComponent } from 'src/app/selectmoney/selectmoney.component';
import { SyncingdataviewerComponent } from 'src/app/module/uzisha/home/syncingdataviewer/syncingdataviewer.component';
import { IonInput } from '@ionic/angular';
import { ServantsService } from 'src/app/services/servants.service';
import { Servant } from 'src/app/interfaces/servants';
import { ServantpickerComponent } from 'src/app/servants/servantpicker/servantpicker.component';
import { Expenditures } from 'src/app/interfaces/expenditures';
import { MarginsSettingsService } from 'src/app/services/margins-settings.service';
import { MarginsSettings } from 'src/app/interfaces/margins-settings';

@Component({
  selector: 'app-newexpenditure',
  templateUrl: './newexpenditure.component.html',
  styleUrls: ['./newexpenditure.component.scss'],
})
export class NewexpenditureComponent implements OnInit {
@ViewChild('defaultinput') defaultinput: IonInput;
@Input() title :string;
@Input() isentry :boolean;
actualservant: Servant={};
actualaccount: Accounts={};
actualMoney: Money={};
showprogress=false;
newservant=this.fb.group({
  user_id:[0],
  name: ['',Validators.required],
  description: [],
  address: [''],
  phone: [''],
  email: [''],
  enterprise_id:[0],
  photo:['']
});

newexpenditure= this.fb.group({
  user_id:[this.appserv.getactualuser().id],
  money_id:[],
  money_abreviation:[],
  ticket_office_id:[0],
  amount:[Validators.required],
  motif:[''],
  beneficiary:[],
  account_name:[''],
  account_id:[0],
  is_validate:[false],
  done_at:[this.appserv.defaultdate()],
  uuid:[''],
  sync_status:[],
  enterprise_id:[this.appserv.getactualuser().enterprise_id]
});

  constructor(private marginlimitserv: MarginsSettingsService, private servantserv:ServantsService, public appserv: AppservicesService, private expenditureserv: ExpendituresService, private fb: FormBuilder,private entryserv: OthersentriesService) { }

  ngOnInit() {
    this.actualMoney=this.appserv.getDefaultmoney();
  }

  ionViewDidEnter(){
    this.defaultinput.setFocus();
  }

  async pickservant(){
    const modal = await this.appserv.modalCtrl.create(
      {
        component:ServantpickerComponent,
        cssClass:'modal-border-radius-20',
        componentProps:{'title':this.isentry?'Provenance':'Bénéficiaire'}
      });
    (await modal).present();
      const {data,role} = await modal.onWillDismiss();
      if(role=='selected'){
        this.actualservant=data;
        this.newexpenditure.patchValue({
          beneficiary:data.id
        });
      }
  }

  addnewservant(){
    this.showprogress=true;
    
    this.newservant.patchValue({
      enterprise_id:this.appserv.getactualuser().enterprise_id,
      user_id:this.appserv.getactualuser().id
    });

    if (this.appserv.isMyDeviceConnected()) {
      this.servantserv.addnew(this.newservant.value).subscribe(
        data=>{
          this.showprogress=false;
          this.appserv.presentToast(`Information ajoutée avec succès`,'success');
          this.servantserv.addtoOffline(data);
          this.actualservant=data;
        },
        error=>{
          this.showprogress=false;
          this.appserv.presentToast(`Impossible d'ajouter l'information`,'danger');
        });
    }else{
      //get offline servants
      const element :Servant={
        user_id:this.appserv.actualUser.id,
        name:this.newservant.getRawValue().name,
        description:this.newservant.getRawValue().description,
        address:this.newservant.getRawValue().address,
        phone:this.newservant.getRawValue().phone,
        email:this.newservant.getRawValue().email,
        enterprise_id:this.appserv.actualEse.id,
        photo:''
      };
      try {
        this.servantserv.addtoOffline(element);
        this.actualservant=element;
        this.appserv.presentToast(`Serveur ajouté avec succès`,'success'); 
      } catch (error) {
        this.appserv.presentToast(`Impossible d'ajouter le serveur. Vérifiez votre connexion`,'danger');
      } 
    }
    
  }

  addnew(){
    const amount =this.newexpenditure.getRawValue().amount;
    if (amount && amount>0) {
        this.showprogress=true;
    
        this.newexpenditure.patchValue({
          money_id:this.actualMoney.id,
          account_id:this.actualaccount.id,
          user_id:this.appserv.getactualuser().id,
          beneficiary:this.actualservant.id
        });

      if(this.isentry){
          //entry method here
          this.savenewentry();
      }else{
            //expenditure method here
            this.savenewexpenditure();
      }
    }else{
       this.appserv.presentToast("Entrer au moins un montant supérieur à 0","warning");
       this.defaultinput.setFocus();
    }
  }

  async savenewentry(){
    if (this.appserv.isMyDeviceConnected()) {
        //save online
        this.entryserv.new(this.newexpenditure.value).subscribe(
          data=>{
            this.showprogress=false;
            this.appserv.presentToast(`Entrée argent effectuée avec succès.`,'success');
            this.entryserv.addToOffline(data);
            this.appserv.modalCtrl.dismiss(data,'added');
          },
          error=>{
            this.showprogress=false;
            this.appserv.presentToast(`Entrée argent échouée. Veuillez vérifier votre connexion internet.`,'success');
          });
    } else {
      /**
         * Save it Offline
         */
        let entry :Expenditures={
              money_name:this.actualMoney.money_name,
              abreviation:this.actualMoney.abreviation,
              account_name:this.actualaccount.name,
              user_name:this.appserv.getactualuser().user_name,
              id:0,
              user_id:this.appserv.getactualuser().id,
              money_id:this.actualMoney.id,
              ticket_office_id: 0,
              amount:this.newexpenditure.getRawValue().amount,
              motif:this.newexpenditure.getRawValue().motif,
              account_id:this.actualaccount.id,
              is_validate: false,
              uuid:this.appserv.getUUID('D'),
              sync_status:'0',
              enterprise_id:this.appserv.getactualEse().id,
              created_at:this.appserv.getDateTime(),
              updated_at:this.appserv.getDateTime(),
              done_at:this.appserv.defaultdate(),
              beneficiarydata:this.actualservant,
              beneficiary_mail:this.actualservant.email,
              beneficiary_name:this.actualservant.name,
              beneficiary_phone:this.actualservant.phone,
              beneficiary:this.actualservant.id?this.actualservant.id:0
          };

          this.entryserv.addToOffline(entry);
          this.newexpenditure.patchValue({
            account_name:this.actualaccount.name,
            money_abreviation:this.actualMoney.abreviation,
            uuid:this.appserv.getUUID('E')
          });
          this.entryserv.addToSyncingOffline(this.newexpenditure.value);
          this.appserv.presentToast(`Entrée argent effectuée avec succès.`,'success');
          this.appserv.modalCtrl.dismiss(entry,'added');
    }
  }
  
  async savenewexpenditure(){
    if (this.appserv.isMyDeviceConnected()) {
        //online save
        this.expenditureserv.addew(this.newexpenditure.value).subscribe(
          (data:any)=>{
            this.showprogress=false;
            if (data.message==='unauthorized') {
              this.appserv.presentToast(`Vous n'êtes pas autorisé à effectuer cette sortie. Veuillez contacter votre hiéarchie pour plus de détails.`,'warning');
            } else {
              this.appserv.presentToast(`Sortie argent effectuée avec succès.`,'success');
              // console.log('expenditure done',data);
              this.expenditureserv.addToOffline(data);
              this.appserv.modalCtrl.dismiss(data,'added');
            }
          },
          error=>{
            this.showprogress=false;
              this.appserv.presentToast(`Sortie argent échouée avec su.`,'warning'); 
          });
    }else{
      this.showprogress=false;
      //test if the use has a limit for spending money
      const offlinelimit :MarginsSettings= this.marginlimitserv.getofflinedata();
        if (!offlinelimit) {
             //offline method
             this.saveofflineExpenditure();
        }else{
          //check the amount fixed for the user limit
          const amount =parseFloat(this.newexpenditure.getRawValue().amount);
          if(amount>offlinelimit.maximum){
            this.appserv.presentToast("Vous n'avez pas l'autorisation d'effectuer une dépense supérieure à ce montant. Veuillez contacter votre admin pour plus de détails.","warning");
          }else{
            this.saveofflineExpenditure();
          }
        }  
      }
  }

  saveofflineExpenditure(){

      let expend :Expenditures={
        money_name:this.actualMoney.money_name,
        abreviation:this.actualMoney.abreviation,
        account_name:this.actualaccount.name,
        user_name:this.appserv.getactualuser().user_name,
        id:0,
        user_id:this.appserv.getactualuser().id,
        money_id:this.actualMoney.id,
        ticket_office_id: 0,
        amount:this.newexpenditure.getRawValue().amount,
        motif:this.newexpenditure.getRawValue().motif,
        account_id:this.actualaccount.id,
        is_validate: false,
        uuid:this.appserv.getUUID('E'),
        sync_status:'0',
        enterprise_id:this.appserv.getactualEse().id,
        created_at:this.appserv.getDateTime(),
        updated_at:this.appserv.getDateTime(),
        done_at:this.appserv.defaultdate()
    };
    
    this.newexpenditure.patchValue({
      account_name:this.actualaccount.name,
      money_abreviation:this.actualMoney.abreviation,
      uuid:this.appserv.getUUID('EX')
    });
    this.expenditureserv.addToSyncingOffline(this.newexpenditure.value);
    this.appserv.presentToast("Dépense argent effectuée avec succès","success");
    this.showprogress=false;
    this.expenditureserv.addToOffline(expend);
    this.appserv.modalCtrl.dismiss(expend,'added');
  }

  async moneypicker(){
    
    const modal = await this.appserv.modalCtrl.create({
      component:SelectmoneyComponent,
      cssClass:'modal-border-radius-20'
    });
    modal.present();
    const {data,role} = await modal.onWillDismiss();
    if(role=='selected'){
      this.actualMoney=data;
      this.newexpenditure.patchValue({
        money_id:data.id
      });
    }
  }

   async accountpicker(){
    const modal = await this.appserv.modalCtrl.create({
      component:AccountpickerComponent,
      cssClass:'modal-border-radius-20'
    });
    modal.present();
    const {data,role} = await modal.onWillDismiss();
    if(role=='selected'){
      this.actualaccount=data;
      this.newexpenditure.patchValue({
        account_id:data.id
      });
      this.defaultinput.setFocus();
    }
  }
  
}
