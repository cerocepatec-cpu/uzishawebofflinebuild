import { Component, OnInit, Input,ViewChild } from '@angular/core';
import { StockHistory } from 'src/app/interfaces/stockhistory';
import { AppservicesService } from '../../services/appservices.service';
import { IonInput } from '@ionic/angular';

@Component({
  selector: 'app-stockhistoryprovider',
  templateUrl: './stockhistoryprovider.component.html',
  styleUrls: ['./stockhistoryprovider.component.scss'],
})
export class StockhistoryproviderComponent implements OnInit {
  @ViewChild('defaultinput') defaultinput:IonInput;
  @Input() mouvements : StockHistory[]=[];
  keptmouvements:StockHistory[]=[];
  filtercriteria="all";
  search:any;
  constructor(public appserv: AppservicesService) { }

  ngOnInit() {
    this.keptmouvements=this.mouvements;
  }
  ionViewDidEnter(){
    this.defaultinput.setFocus();
  }

  handlefilterchange($event){
    switch ($event.detail.value) {
      case 'cash':
        this.mouvements=this.keptmouvements.filter(h=>h.type_approvement==='cash');
        break; 
      case 'debt':
        this.mouvements=this.keptmouvements.filter(h=>h.type_approvement==='credit');
        break; 
      case 'all':
        this.mouvements=this.keptmouvements;
        break;
    
      default:
        break;
    }
  }
}
