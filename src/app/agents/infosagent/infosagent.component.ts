import { Component, OnInit, Input } from '@angular/core';
import { AppservicesService } from 'src/app/services/appservices.service';
import { EditagentComponent } from '../editagent/editagent.component';
import { Users } from 'src/app/interfaces/users';
import { SecurityComponent } from '../security/security.component';
import { ChangepermissionsComponent } from '../changepermissions/changepermissions.component';
import { UsersService } from 'src/app/services/users.service';

@Component({
  selector: 'app-infosagent',
  templateUrl: './infosagent.component.html',
  styleUrls: ['./infosagent.component.scss'],
})
export class InfosagentComponent implements OnInit {
@Input() actualuser:Users={};
defaultavatar='';
showsecurityprogress=false;
showpermissionprogress=false;
  constructor(public appserv: AppservicesService, private Userserv: UsersService) { }

  ngOnInit() {}


  async openeditprofil() {
    const modal = await this.appserv.modalCtrl.create({
      component: EditagentComponent,
      componentProps: { 'agentsent': this.appserv.getactualuser()},
      cssClass: 'modal-border-radius-20'
    });
    modal.present();

    const { data, role } = await modal.onWillDismiss();
    if (role === 'edited') {
      //do what you're supposed to do
    }
  }

  async gotochangepermission(){

    const modal = await this.appserv.modalCtrl.create({
      component: ChangepermissionsComponent,
      componentProps: { 'usersent': this.actualuser},
      cssClass: 'modal-border-radius-20'
    });
    modal.present();

    const { data, role } = await modal.onWillDismiss();
    if (role === 'edited') {
      //do what you're supposed to do
    }
  }

  async gotochangesecurity(){
    const modal = await this.appserv.modalCtrl.create({
      component: SecurityComponent,
      componentProps: { 'usersent':this.actualuser},
      cssClass: 'modal-border-radius-20'
    });
    modal.present();

    const { data, role } = await modal.onWillDismiss();
    if (role === 'edited') {
      this.actualuser.user_password=data.user_password;
    }
  }

  editAgentStatus(user: Users,status:string){
    if (user.status===status) {
      this.appserv.presentToast('Aucune modification à éffectuer','primary');
    } else {
      user.loading=true;
      let msg =status==='enabled'?'activé':'désactivé';
      this.Userserv.edithagentstatus({user_id:user.id,status:status}).subscribe(
        response =>{
          user.loading=false;
          user.status=response.status;
          this.appserv.presentToast(`Agent ${msg} avec succès!`,'success');
        },
        error=>{
          user.loading=false;
          this.appserv.presentToast('Impossible de terminer le traitement. Veuillez réessayer','danger');
        }); 
    }
  }
 async  activeuser(){
    const ctrl = await this.appserv.alertctrl.create({
      header:'Activation compte',
      message:'Voulez-vous vraiment activer ce compte?',
      mode:'ios',
      buttons:[
        {text:'Annuler',role:'cancel'},
        {text:'Oui',handler:()=>{
          this.editAgentStatus(this.actualuser,'enabled');
        }}
      ]
    });
    ctrl.present();
  }

  async  disactiveuser(){
    const ctrl = await this.appserv.alertctrl.create({
      header:'Désactivation compte',
      message:'Voulez-vous vraiment désactiver ce compte?',
      mode:'ios',
      buttons:[
        {text:'Annuler',role:'cancel'},
        {text:'Oui',handler:()=>{
          this.editAgentStatus(this.actualuser,'disabled');
        }}
      ]
    });

    ctrl.present();
  }
}
