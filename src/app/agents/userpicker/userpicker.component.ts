import { UsersService } from './../../services/users.service';
import { Component, OnInit,Input } from '@angular/core';
import { UserDeposit } from 'src/app/interfaces/userDeposit';
import { Users } from 'src/app/interfaces/users';
import { AppservicesService } from 'src/app/services/appservices.service';

@Component({
  selector: 'app-userpicker',
  templateUrl: './userpicker.component.html',
  styleUrls: ['./userpicker.component.scss'],
})
export class UserpickerComponent implements OnInit {
  @Input() multiselect:any;
  @Input() criteria:any;
  @Input() listsent:UserDeposit[]=[];
  listusers: Users[]=[];
  selectedusers: Users[]=[];
  search:any;

  constructor(public appserv: AppservicesService,private userserv: UsersService) { }

  ngOnInit() {
    this.getlistusers();
  }

  sendList(){
    this.sendselecteduser();
  }

  selected(user: Users){
    if(this.multiselect>0 || this.criteria==="multiple"){
      const ifexists = this.selectedusers.indexOf(user);
      if(ifexists===-1){
        this.selectedusers.push(user);
        user.selected=true;
      }else{
        this.selectedusers=this.selectedusers.filter(u=>u!=user);
        user.selected=false;
      }
    }else{
      this.appserv.modalCtrl.dismiss(user,'selected');
    }
  }

  sendselecteduser(){
    this.appserv.modalCtrl.dismiss(this.selectedusers,'selected');
  }

  getlistusers(){
    this.userserv.getlistusers(this.appserv.getactualuser().enterprise_id).subscribe(
      data=>{
        if(this.multiselect>0){
          data.forEach(user => {
             const searchfor=this.listsent.filter(a=>a.user_id===user.id);
             if(searchfor.length==0){
              this.listusers.push(user);
             }
          });
        }else{
          this.listusers=data;
        }
      },
      error=>{
        this.appserv.presentToast(`Erreur lors de la récupération de la liste des agents`,'danger');
      }
    )
  }
}
