/* eslint-disable @typescript-eslint/naming-convention */
import { Component, Input, OnInit } from '@angular/core';
import { Mouvement } from 'src/app/interfaces/mouvement';
import { ModalController } from '@ionic/angular';
import { FormBuilder } from '@angular/forms';
import { AppservicesService } from 'src/app/services/appservices.service';
import { Tubs } from 'src/app/interfaces/tubs';

@Component({
  selector: 'app-newoperationtub',
  templateUrl: './newoperationtub.component.html',
  styleUrls: ['./newoperationtub.component.scss'],
})
export class NewoperationtubComponent implements OnInit {
  @Input() tubsent: Tubs;
  @Input() lastmouvments: Mouvement[];
  showentriesbloc=true;showwayoutsbloc=false;
  listmouvements: Mouvement[]=[];
  entries: Mouvement[]=[];
  wayouts: Mouvement[]=[];
  recents: Mouvement[]=[];

  newoperation = this.formbuild.group({
    type:['entry'],
    amount:[0],
    user_id:[],
    motif:[],
    fund_id:[],
    date_operation:[],
    enterprise_id:[]
  });
  constructor(private appserv: AppservicesService,private modalctrl: ModalController,private formbuild: FormBuilder) { }

  ngOnInit() {}

  async closemodal(){this.modalctrl.dismiss();}

  async resetform(){
    this.newoperation.patchValue({
      amount:0,
      motif:''
    });
  }

  async updatetubsent(){
    if(this.newoperation.get('type').value==='entry'){
      this.tubsent.sold +=this.newoperation.get('amount').value;
    }else if(this.newoperation.get('type').value==='wayout'){
      this.tubsent.sold -=this.newoperation.get('amount').value;
    }
  }

  async addnewoperation(){
    if(this.newoperation.getRawValue().date_operation){
      if(this.newoperation.get('amount').value){
        if(this.newoperation.get('type').value){
          this.newoperation.patchValue({
            user_id:this.appserv.actualUser.id,
            fund_id:this.tubsent.id,
            enterprise_id:this.appserv.actualUser.enterprise_id
          });
          const load = await this.appserv.loadctrl.create({
            message:'Opération en cours...',
            spinner:'circles',
            translucent:true,
            mode:'ios'
          });
          load.present();
          this.appserv.newoperation(this.newoperation.value).subscribe(
            data=>{
              load.dismiss();
              this.recents.unshift(data);
              this.lastmouvments.unshift(data);
              this.appserv.presentToast(`Opération effectuée avec succès`,'success');
              this.updatetubsent();
              this.resetform();
            },
            error=>{
              load.dismiss();
              this.appserv.presentToast(`Impossible de passer l'opération. Vérifier le solde de votre caisse`,'danger');
            }
          );
        }else{
          this.appserv.presentToast(`Veuillez cocher un type d'opération`,'warning');
        }
      }else{
        this.appserv.presentToast(`Veuillez entrer montant svp!`,'warning');
      }
    }else{
      this.appserv.presentToast(`Veuillez entrer une date svp!`,'warning');
    }
  }

}
