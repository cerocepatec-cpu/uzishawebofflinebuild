import { Component, OnInit } from '@angular/core';
import { AppservicesService } from 'src/app/services/appservices.service';
import { Fences } from 'src/app/interfaces/fences';
import { FenceService } from 'src/app/services/fence.service';
import { InfosfenceComponent } from './infosfence/infosfence.component';
import { EditfenceComponent } from './editfence/editfence.component';
import { NewfenceComponent } from './newfence/newfence.component';
@Component({
  selector: 'app-fences',
  templateUrl: './fences.component.html',
  styleUrls: ['./fences.component.scss'],
})
export class FencesComponent implements OnInit {

  showcheckbox=false;
  showprogress=false;
  keptFences: Fences[]=[];
  listselectedfences: Fences[]=[];
  listFences: Fences[]=[];
  deletedfences: Fences[]=[];
  keyword:any;

  constructor(public appserv: AppservicesService, private Fenceserv: FenceService) { }

  ngOnInit() {
    this.getlist(this.appserv.getactualuser().enterprise_id);
  }

  async menufence(fence: Fences){

    if(this.showcheckbox){
      const ifexists = this.listselectedfences.indexOf(fence);
      if(ifexists==-1){
        this.listselectedfences.push(fence);
      }else{
        this.listselectedfences=this.listselectedfences.filter(r=>r!=fence);
      }
    }else{
      this.detailfence(fence);
    }
  }

  async deletefence(fence: Fences){
    const alert = await this.appserv.alertctrl.create({
      header:'Suppression',
      subHeader:`${fence.user_name}`,
      message:'Voulez-vous vraiment supprimer cette clôture?',
      mode:'ios',
      translucent:true,
      buttons:[
        {text:'Non',role:'cancel'},
        {text:'Oui',handler: async ()=> {
          this.showprogress=true;
          this.Fenceserv.delete(fence).subscribe(
            data=>{
              this.showprogress=false;
              if(data>0){
                this.appserv.presentToast(`Clôture supprimée avec succès`,'success');
                this.listFences=this.listFences.filter(a=>a!=fence);
                this.keptFences=this.keptFences.filter(a=>a!=fence);
              }else{
                this.appserv.presentToast(`Opération  echouée:`,'warning');
              }
            },
            error=>{
              this.showprogress=false;
              this.appserv.presentToast(`Suppression impossible`,'danger');
            }
          );
        },}
      ]
    });
    alert.present();
  }

  async editfence(fence: Fences){
    const modal = await this.appserv.modalCtrl.create({
      component:EditfenceComponent,
      componentProps:{'Fencesent':fence}
    });
    modal.present();
  }

  async detailfence(fence: Fences){
    const modal = await this.appserv.modalCtrl.create({
      component:InfosfenceComponent,
      componentProps:{'fencesent':fence},
      cssClass:"modal-border-radius-20"
    });
    modal.present();
    const {data,role} = await modal.onWillDismiss();
    if(role=='deleted'){
      this.listFences=this.listFences.filter(a=>a!=fence);
    }
  }

  getlist(object: any){
    this.showprogress=true;
    this.Fenceserv.getall(object).subscribe(
      data=>{
        this.showprogress=false;
        this.listFences=data;
        this.keptFences=data;
      },
      error=>{
        this.showprogress=false;
        this.appserv.presentToast(`Erreur survenue lors du chargement des clôtures. Vérifiez votre connexion`,'danger');
      }
    )
  }

  async multipledelete(){
    const alert = await this.appserv.alertctrl.create({
      header:'Suppression multiple',
      mode:'ios',
      message:`Voulez-vous supprimer ${this.listselectedfences.length>1?'ces':'cette'} ${this.listselectedfences.length>1?this.listselectedfences.length:""} clôture${this.listselectedfences.length>1?'s':''}? `,
      translucent:true,
      buttons:[
        {text:'Non',role:'cancel'},
        {text:'Oui',handler: async ()=> {
          this.listselectedfences.forEach(fence => {
            //console.log(fence);
            this.showprogress=true;
            this.Fenceserv.delete(fence.fence.id).subscribe(
              data=>{
                this.showprogress=false;
                if(data>0){
                  this.listselectedfences=this.listselectedfences.filter(a=>a!=fence);
                  this.deletedfences.push(fence);
                  if(this.listselectedfences.length==0){
                    this.appserv.presentToast(`${this.deletedfences.length} suppression${this.deletedfences.length>1?'s':''} effectuée${this.deletedfences.length>1?'s':''} avec succès`,'success');
                  }

                  this.listFences=this.listFences.filter(a=>a!=fence);
                  if(this.listselectedfences.length==0){
                    this.showcheckbox=false;
                  }
                }else{
                  this.appserv.presentToast(`Opération  echouée:`,'warning');
                }
              },
              error=>{
                //console.log(error);
                this.showprogress=false;
                this.appserv.presentToast(`Suppression impossible`,'danger');
              }
            );
          });
        },}
      ]
    });
    alert.present();
  }

  filterbytype(criteria: string){
    this.listFences=this.keptFences.filter(a=>a===criteria);
  }

  deletefilter(){
    this.listFences=this.keptFences;
  }

   async newfence(){
    const modal = await this.appserv.modalCtrl.create({
      component:NewfenceComponent,
      cssClass:'modal-border-radius-20'
    });
    modal.present();
    const {data,role} = await modal.onWillDismiss();
    if(role=='added'){
        this.listFences.unshift(data);
    }
  }

}
