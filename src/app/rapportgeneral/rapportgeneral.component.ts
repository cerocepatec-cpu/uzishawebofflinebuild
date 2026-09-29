import { Component, OnInit } from '@angular/core';
import { AppservicesService } from '../services/appservices.service';
import Chart from 'chart.js/auto';
import { UsersService } from '../services/users.service';
import { Debts } from '../interfaces/debts';
import { Fences } from '../interfaces/fences';
import { OthersEntries } from '../interfaces/otherentries';
import { Expenditures } from '../interfaces/expenditures';
import { Invoice } from '../interfaces/invoices';
import { Money } from '../interfaces/money';
import { OthersentriesPage } from '../othersentries/othersentries.page';
import { ExpendituresComponent } from '../finances/expenditures/expenditures.component';
import { InvoicesComponent } from '../finances/invoices/invoices.component';
import { DebtsPage } from '../debts/debts.page';
import { FenceService } from '../services/fence.service';
import { InfosfenceComponent } from '../finances/fences/infosfence/infosfence.component';
import { VersementsComponent } from '../finances/fences/versements/versements.component';

@Component({
  selector: 'app-rapportgeneral',
  templateUrl: './rapportgeneral.component.html',
  styleUrls: ['./rapportgeneral.component.scss'],
})
export class RapportgeneralComponent implements OnInit {
total_cash=0;
total_credits=0;
total_entries=0;
total_expenditures=0;
total_fences=0;
total_debts=0;
sold_fund=0;
totalGeneralEntries=0;
totalGeneralExpenditures=0;

totalfidelity=0;
totalEntriesCautions=0;
totalSellByCautions=0;
totalSellByBonus=0;
totalEntriesBonus=0;
totalSellBypoints=0;
totalEntriesPoints=0;

cash:Invoice[]=[];
credits:Invoice[]=[];
expenditures:Expenditures[]=[];
entries:OthersEntries[]=[];
fences:Fences[]=[];
debts:Debts[]=[];
monthtotalentries=0;
showprogress=false;
accountsegment="all";
from=this.appserv.defaultdate();
to=this.appserv.defaultdate();
accounts:any;
accountsFiltered:any;
maxAccount:any;
minAccount:any;
actualuser:any;
showaccountentry=true;
showaccountexp=true;
defaultMoney=this.appserv.getDefaultmoney();
totalaccounts=0;
chart: any;
soldChart: any;
labelChart:string[]=[];
ChartData:string[]=[];


  constructor(public appserv: AppservicesService,private userServ: UsersService, private Fenceserv: FenceService) { }

  ngOnInit() {

    this.actualuser=this.appserv.getactualuser();
    this.dashboard();
    this.barchart();
    // this.SoldBarChart();
  }

  handleRefresh(event:any) {
    setTimeout(() => {
      this.ngOnInit();
      event.target.complete();
    }, 2000);
  };
  
  async menufence(fence:Fences){
    if (this.appserv.actualUser.user_type==="super_admin" && this.appserv.permissionFilter('clôtures', 'delete')) {
      const sheet = await this.appserv.actionsheetctrl.create({
        header:`${fence.user_name} (${fence.amount_due} ${this.defaultMoney.abreviation})`,
        translucent:true,
        mode:'ios',
        buttons:[
          {text:"Annuler",role:"cancel"},
          {text:"Détail",handler:()=>{
            this.detailfence(fence);
          }},
          {text:"Réceptionner",handler:()=>{
            this.vertsement(fence);
          }},
          {text:"Supprimer",handler:()=>{
            this.deletefence(fence);
          }}
        ]
        });
        sheet.present();
    }
  }

  async detailfence(fence: Fences){
    const modal = await this.appserv.modalCtrl.create({
      component:InfosfenceComponent,
      componentProps:{'fencesent':{fence:fence}},
      cssClass:"modal-border-radius-20"
    });
    modal.present();
    const {data,role} = await modal.onWillDismiss();
    if(role=='deleted'){
      this.fences=this.fences.filter(a=>a!=fence);
    }
  }

  async vertsement(fence: Fences){

    const modal =await  this.appserv.modalCtrl.create({
      component:VersementsComponent,
      componentProps:{'fencesent':{fence:fence}},
      cssClass:"modal-border-radius-20"
    });
    (await modal).present();
    await modal.onWillDismiss();
    this.ngOnInit();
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
          this.Fenceserv.delete(fence.id).subscribe(
            data=>{
              this.showprogress=false;
              if(data>0){
                this.appserv.presentToast(`Clôture supprimée avec succès`,'success');
                this.fences=this.fences.filter(a=>a!=fence);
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

  updateAccountTotal(){
    this.totalaccounts=0;
    this.labelChart=[];
    this.ChartData=[];
    if (this.accountsegment==='all') {
      this.showaccountentry=true;
      this.showaccountexp=true;
      if (this.accounts && this.accounts.length>0) {
        this.accounts.forEach(element => {
          this.totalaccounts=this.totalaccounts+(element.expenditures_amount+element.entries_amount);
          this.labelChart.push(element.account.name);
          this.ChartData.push(element.expenditures_amount+element.entries_amount);
        });
      }
    }
  
    if(this.accountsegment==='entries'){
      this.showaccountentry=true;
      this.showaccountexp=false;
      this.accounts.forEach(element => {
        this.totalaccounts=this.totalaccounts+element.entries_amount;
        this.ChartData.push(element.entries_amount);
      });
    }
    
    if(this.accountsegment==='withdraw'){
      this.showaccountentry=false;
      this.showaccountexp=true;
      this.accounts.forEach(element => {
        this.totalaccounts=this.totalaccounts+element.expenditures_amount;
        this.ChartData.push(element.expenditures_amount);
      });
    }
   
    this.filteraccounts();
   }
  
   filteraccounts(){
    if (this.accounts && this.accounts.length>0) {
      let accoutslist = this.accounts;
   
      if (this.accountsegment==='all') {
        const maxAcc = Math.max(...accoutslist.map(ac=>ac.expenditures_amount+ac.entries_amount));
        let listmax = accoutslist.filter(a=>a.expenditures_amount+a.entries_amount === maxAcc);
        this.maxAccount=listmax;
          
        const minAcc = Math.min(...accoutslist.map(ac=>(ac.expenditures_amount+ac.entries_amount)>0));
        let listmin = accoutslist.filter(a=>a.expenditures_amount+a.entries_amount === minAcc);
        this.minAccount=listmin;
      }
    
      if(this.accountsegment==='entries'){
        const maxAcc = Math.max(...accoutslist.map(ac=>ac.entries_amount));
        let listmax = accoutslist.filter(a=>a.entries_amount === maxAcc);
        this.maxAccount=listmax;
         
        const minAcc = Math.min(...accoutslist.map(ac=>ac.entries_amount));
        let listmin = accoutslist.filter(a=>a.entries_amount === minAcc);
        this.minAccount=listmin;
      }
      
      if(this.accountsegment==='withdraw'){
        const maxAcc = Math.max(...accoutslist.map(ac=>ac.expenditures_amount));
        let listmax = accoutslist.filter(a=>a.expenditures_amount=== maxAcc);
        this.maxAccount=listmax;
        
        const minAcc = Math.min(...accoutslist.map(ac=>ac.expenditures_amount));
        let listmin = accoutslist.filter(a=>a.expenditures_amount === minAcc);
        this.minAccount=listmin;
      } 
    }
   }
    dashboard(){
      this.showprogress=true;
      const object ={'from':this.from,'to':this.to,'user_id':this.appserv.getactualuser().id};
      if (this.appserv.isMyDeviceConnected()) {
        this.userServ.dashboard(object).subscribe(
          (data:any)=>{
            console.log('dashboard data',data);
            this.showprogress=false;
            this.total_cash=data.total_cash;
            this.total_credits=data.total_credits;
            this.total_entries=data.total_entries;
            this.total_expenditures=data.total_expenditures;
            this.total_fences=data.total_fences;
            this.total_debts=data.total_debts;
            this.cash=data.cash;
            this.credits=data.credits;
            this.expenditures=data.expenditures;
            this.entries=data.entries;
            this.fences=data.fences;
            this.debts=data.debts;
            this.accounts=data.accounts;
            this.sold_fund=(this.total_cash+this.total_entries)-(this.total_expenditures);
            this.defaultMoney=data.default_money;
            this.totalaccounts=0;
            this.from=data.from;
            this.to=data.to;
            this.totalGeneralEntries=(this.total_cash+this.total_entries);
            this.totalGeneralExpenditures=(this.total_credits+this.total_expenditures);
              //fidelity variables
            this.totalEntriesCautions=data.totalEntriesCautions;
            this.totalSellByCautions=data.totalSellByCautions;

            this.totalEntriesBonus=data.totalEntriesBonus;
            this.totalSellByBonus=data.totalSellByBonus;

            this.totalEntriesPoints=data.totalEntriesPoints;
            this.totalSellBypoints=data.totalSellBypoints;

            this.totalfidelity=this.totalEntriesCautions+this.totalSellByCautions+this.totalEntriesBonus+this.totalSellByBonus+ this.totalEntriesPoints+this.totalSellBypoints;
            
            this.barchart();
            this.updateAccountTotal();
            this.SoldBarChart();
            this.MobileSoldBarChart();
          },
          error=>{
          this.showprogress=false;
            this.appserv.presentToast('Une erreur est survenue lors de la récupération des données','danger');
          });
  
      }else{
        this.showprogress=false;
        this.total_cash=0;
        this.total_credits=0;
        this.total_entries=0;
        this.total_expenditures=0;
        this.total_fences=0;
        this.total_debts=0;
        this.cash=[];
        this.credits=[];
        this.expenditures=[];
        this.entries=[];
        this.fences=[];
        this.debts=[];
        this.accounts=[];
        this.sold_fund=0;
        this.defaultMoney=this.appserv.defaultmoney;
        this.totalaccounts=0;
        this.from=object.from;
        this.to=object.to;
        this.totalGeneralEntries=0;
        this.totalGeneralExpenditures=0;
      } 
  }
  
  /** fences methods */
    deletefilterfences(){}
    async fencesfilterbyagent(){}
    async fencesfilterPOS(){}
    async fencesperiodicfilter(){
     const period = await this.periodicfilter();
    }
  
    async gotoentries(){
      const modal = await this.appserv.modalCtrl.create({
        component:OthersentriesPage,
        cssClass:"modal-border-radius-20"
      });
      modal.present();
      await modal.onWillDismiss();
      this.ngOnInit();
    }  
    
    async gotodebts(){
      const modal = await this.appserv.modalCtrl.create({
        component:DebtsPage,
        componentProps:{"ismodal":true},
        cssClass:"modal-border-radius-20"
      });
      modal.present();
      await modal.onWillDismiss();
      this.ngOnInit();
    }   
    
    async gotoinvoices(){
      const modal = await this.appserv.modalCtrl.create({
        component:InvoicesComponent,
        cssClass:"modal-border-radius-20"
      });
      modal.present();
      await modal.onWillDismiss();
      this.ngOnInit();
    }  
    
    async gotoexpenditures(){
      const modal = await this.appserv.modalCtrl.create({
        component:ExpendituresComponent,
        cssClass:"modal-border-radius-20"
      });
      modal.present();
      await modal.onWillDismiss();
      this.ngOnInit();
    }
    /**
     * Balance methods
     */
    deletefilterbalance(){}
  
    async balanceperiodicfilter(){
      const period = await this.periodicfilter();
    }
    
    async filterbalancePOS(){}
  
    
  
    /**
     * Accounts methods
     */
    async deletefilteraccount(){}
  
    async accountperiodicfilter(){
      const period = await this.periodicfilter();
    }
  
    async accountsfilterbyagent(){}
  
    async accountAccountfilter(){}
  
    async accountPOSfilter(){}
  
    accountsegmentfilter(){
      if (this.accountsegment==='all') {
        this.showaccountentry=true;
        this.showaccountexp=true;
      }
  
      if(this.accountsegment==='entries'){
        this.showaccountentry=true;
        this.showaccountexp=false;
      }
      
      if(this.accountsegment==='withdraw'){
        this.showaccountentry=false;
        this.showaccountexp=true;
      }
      this.updateAccountTotal();
    }
  
    /**
     * Debts methods
     */
    async deletefilterDebts(){}
    
    async debtfilterbyagent(){}
  
    async debtperiodicfilter(){
      const period = await this.periodicfilter();
    }
  
    async debtfilterbyCustomer(){}
    async debtfilterbyPOS(){}
    /**
     * Expenditures methods
     */
    async deletefilterExpenditures(){}
    async ExpendituresFilterbyAgent(){}
    async ExpendituresPeriodicFilter(){
      const period = await this.periodicfilter();
    }
    async ExpendituresFilterbyAccount(){}
    async ExpendituresFilterbyPOS(){}
  
    /**
     * Entries
     */
    async deletefilterEntries(){}
    async EntriesFilterbyAgent(){}
    async EntriesPeriodicFilter(){
      const period = await this.periodicfilter();
    }
    async EntriesFilterbyAccount(){}
    async EntriesFilterbyPos(){}
  
    /**
     * general methods
     */
    async periodicfilter(){
      let dateFrom="";
      let dateTo="";
      const modal = await this.appserv.periodicfilter();
      modal.present(); 
    
      const {data,role} = await modal.onWillDismiss();
      if(role=='selected'){
        dateFrom=data.from;
        dateTo=data.to;
      }
      return {from:dateFrom,to:dateTo};
    }
  
    async dashboardperiodfilter(){
      const period = await  this.periodicfilter();
      this.from=period.from;
      this.to=period.to;
      this.dashboard();
    }
    async generalPOSfilter(){}

  barchart(){
    this.updateAccountTotal();
    if (this.chart) {
      this.chart.destroy();
    }
    this.chart = new Chart('canvas', {
      type: 'bar',
      data: {
        labels: this.labelChart,
        datasets: [
          {
            label:`Montant en ${this.appserv.getDefaultmoney().abreviation}`,
            data: this.ChartData,
            borderWidth: 1,
          },
        ],
      },
      options: {
        scales: {
          y: {
            beginAtZero: true,
          },
        },
      },
    });
  }  
  
  SoldBarChart(){
    if(this.soldChart){
      this.soldChart.destroy();
    }
    this.soldChart = new Chart('soldcanvas', {
      type:'doughnut',
      data:{
      labels: [
        'Sorties',
        'Entrées'
      ],
      datasets: [{
        label:`Montant en ${this.defaultMoney.abreviation}`,
        data: [this.totalGeneralExpenditures,this.totalGeneralEntries],
        backgroundColor: [
          'rgb(255, 99, 132)',
          'rgb(54, 162, 235)'
        ],
        hoverOffset: 2
      }]
    },
  options:{
    animation:{
      animateRotate:true
    }
  }});
  }  
  
  MobileSoldBarChart(){
    if(this.soldChart){
      this.soldChart.destroy();
    }
    this.soldChart = new Chart('soldcanvas2', {
      type:'doughnut',
      data:{
      labels: [
        'Sorties',
        'Entrées'
      ],
      datasets: [{
        label:`Montant en ${this.defaultMoney.abreviation}`,
        data: [this.totalGeneralExpenditures,this.totalGeneralEntries],
        backgroundColor: [
          'rgb(255, 99, 132)',
          'rgb(54, 162, 235)'
        ],
        hoverOffset: 2
      }]
    },
  options:{
    animation:{
      animateRotate:true
    }
  }});
  }
}
