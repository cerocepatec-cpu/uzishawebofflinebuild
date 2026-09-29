import { Component, OnInit,Input } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { DepositpickerComponent } from 'src/app/articles/depositpicker/depositpicker.component';
import { PickenterpriseComponent } from 'src/app/enterprises/pickenterprise/pickenterprise.component';
import { Deposits } from 'src/app/interfaces/deposit';
import { Enterprise } from 'src/app/interfaces/enterprise';
import { Role } from 'src/app/interfaces/role';
import { PermissionsComponent } from 'src/app/roles/permissions/permissions.component';
import { PickrolesComponent } from 'src/app/roles/pickroles/pickroles.component';
import { AppservicesService } from 'src/app/services/appservices.service';
import { UsersService } from 'src/app/services/users.service';
import { PermissionService } from '../../services/permission.service';
import { Users } from 'src/app/interfaces/users';
import { NewroleComponent } from 'src/app/roles/newrole/newrole.component';

@Component({
  selector: 'app-newagent',
  templateUrl: './newagent.component.html',
  styleUrls: ['./newagent.component.scss'],
})
export class NewagentComponent implements OnInit {
  @Input() userSent:Users;
  showcreatingprogress=false;
  showothersinfosbloc=false;
  actualdeposit:Deposits={};
  listroles:any[];
  actualrole:Role;
  actualenterprise:Enterprise={};

  agentform=this.fb.group(
    {
      id:[0],
      department_id: [0],
      user_name: ['',Validators.required],
      user_mail: [''],
      email_verified_at: [''],
      user_phone: [''],
      user_password: ['',Validators.required],
      user_password2: [''],
      user_type: [''],
      status: [''],
      permissions: [0],
      note: [''],
      avatar: [''],
      address: [''],
      enterprise_id:[0,Validators.required],
      level: [''],
      affectation_id:[0],
      deposit_id:[]
    });

  constructor(public appserv: AppservicesService, private fb: FormBuilder, private userserv: UsersService, private permissionService: PermissionService) { }

  ngOnInit() {
    //console.log('user Sent add',this.userSent);
    if (this.userSent) {
      this.sycingData();
    } else {
      this.agentform.patchValue({
        enterprise_id:this.appserv.getactualuser().enterprise_id,
        user_type:'admin',
        status:'enabled'
      });
    }
    this.permissionService.getall(this.appserv.getactualuser().enterprise_id).subscribe((resp)=>{
      this.listroles = resp
    })
  }

  async changestatus(status: string){
    this.agentform.patchValue({
      status:status
    });
  }

  sycingData(){
    this.agentform.patchValue({
      id:this.userSent.id,
      department_id:this.userSent.department_id,
      user_name:this.userSent.user_name,
      user_mail:this.userSent.user_mail,
      email_verified_at:this.userSent.email_verified_at,
      user_phone:this.userSent.user_phone,
      user_password:this.userSent.user_password,
      user_password2:this.userSent.user_password,
      user_type:this.userSent.user_type,
      status:this.userSent.status,
      permissions:this.userSent.permissions,
      note:this.userSent.note,
      avatar:this.userSent.avatar,
      address:this.userSent.adress,
      enterprise_id:this.userSent.enterprise_id,
      level:this.userSent.level,
      affectation_id:this.userSent.affectation_id
    });
  }
  
  reversingData(user: Users){
    this.userSent.id=user.id;
    this.userSent.department_id=user.department_id;
    this.userSent.user_name=user.user_name;
    this.userSent.user_mail=user.user_mail;
    this.userSent.email_verified_at=user.user_mail;
    this.userSent.user_phone=user.user_phone;
    this.userSent.user_password=user.user_password;
    this.userSent.user_type=user.user_type;
    this.userSent.status=user.status;
    this.userSent.permissions=user.permissions;
    this.userSent.note=user.note;
    this.userSent.avatar=user.avatar;
    this.userSent.adress=user.adress;
    this.userSent.enterprise_id=user.enterprise_id;
    this.userSent.level=user.level;
    this.userSent.affectation_id=user.affectation_id;
    this.userSent.role_permissions=user.role_permissions;
    this.userSent.role_description=user.role_description;
    this.userSent.role_title=user.role_title
  }

  async addnewagent(){
    if (this.userSent) {
      this.edituser();
    } else {
      const password1=this.agentform.getRawValue().user_password;
      const password2=this.agentform.getRawValue().user_password2;

      if(password1===password2){
        this.showcreatingprogress=true;
        if (this.actualrole) {
          this.agentform.patchValue({
            permissions:this.actualrole.id
          });
        }
        this.userserv.new(this.agentform.value).subscribe(
          data=>{
            this.showcreatingprogress=false;
            this.appserv.presentToast(`Utilisateur ajouté avec succès`,'success');
            this.appserv.modalCtrl.dismiss(data,'added');
            this.userserv.saveoffline(data);
          },
          error=>{
            this.showcreatingprogress=false;
            this.appserv.presentToast(`Une erreur est survenue lors de l'ajout du nouveau utilisateur`,'danger');
          }
        );
      }else{
        this.appserv.presentToast(`Les deux mots de passe ne sont pas uniformes`,'warning');
      } 
    }
  }

  edituser(){
    this.showcreatingprogress=true;
    this.userserv.edithagentapi(this.agentform.value).subscribe(
      data=>{
        this.showcreatingprogress=false;
        this.appserv.presentToast(`Agent modifié avec succès`,'success');
        this.reversingData(data);
        this.appserv.modalCtrl.dismiss(data,'added');
      },
      error=>{
        this.showcreatingprogress=false;
        this.appserv.presentToast(`Impossible de modifier l'agent. Veuillez réessayer plus tard`,'danger');
      }
    )
  }

  async pickroles(){
    const modal = await this.appserv.modalCtrl.create({
      component:NewroleComponent,
      cssClass:'modal-border-radius-20'
    });
    modal.present();
    const {data,role} = await modal.onWillDismiss();
    if (role=='added') {
      this.listroles.unshift(data);
      this.actualrole=data;
    }
  }

  async pickdeposit(){
    const modal = await this.appserv.modalCtrl.create({
      component:DepositpickerComponent,
      cssClass:'modal-border-radius-20'
    });
    modal.present();
    const {data,role} = await modal.onWillDismiss();
    if (role=='selected') {
      this.actualdeposit=data;
      this.agentform.patchValue({
        deposit_id:this.actualdeposit.id
      });
    }
  }

  roleChange(e) {
    this.actualrole = e.detail.value
    this.agentform.patchValue({
      permissions:this.actualrole.id
    });
  }

  roleCancel() {
  }

  roleDismiss() {
  }
}
