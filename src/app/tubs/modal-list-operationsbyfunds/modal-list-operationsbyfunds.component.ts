import { Component, Input, OnInit } from '@angular/core';
import { Mouvement } from 'src/app/interfaces/mouvement';
import { Tubs } from 'src/app/interfaces/tubs';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-modal-list-operationsbyfunds',
  templateUrl: './modal-list-operationsbyfunds.component.html',
  styleUrls: ['./modal-list-operationsbyfunds.component.scss'],
})
export class ModalListOperationsbyfundsComponent implements OnInit {
@Input() listmouvements: Mouvement[];
@Input() tubsent: Tubs;
search: any;
allmouvements: Mouvement[]=[];
operationsfilter='all';
constructor(private modal: ModalController) { }

  ngOnInit() {this.allmouvements=this.listmouvements;}
  async closemodal(){
    this.modal.dismiss();
  }

  async filteroperations(criteria: string){
    if(criteria==='all'){
      this.listmouvements=this.allmouvements;
    }
    if(criteria==='entry'){
      this.listmouvements=this.allmouvements.filter(m=>m.type===criteria);
    }
    if(criteria==='wayout'){
      this.listmouvements=this.allmouvements.filter(m=>m.type===criteria);
    }
  }
}
