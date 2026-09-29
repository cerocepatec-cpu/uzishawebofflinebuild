import { Component, ElementRef, OnInit, ViewChild, Input } from '@angular/core';
import { Articles } from '../../interfaces/articles';
import { AppservicesService } from '../../services/appservices.service';
import { StockHistory } from '../../interfaces/stockhistory';
import { Users } from '../../interfaces/users';
import { StockService } from 'src/app/services/stock.service';
import { PosPrintingOptions } from 'src/app/interfaces/posprintingoptions';
import { ArticlesService } from 'src/app/services/articles.service';

@Component({
  selector: 'app-printgeneraldetails',
  templateUrl: './printgeneraldetails.component.html',
  styleUrls: ['./printgeneraldetails.component.scss'],
})
export class PrintgeneraldetailsComponent implements OnInit {
  @ViewChild('invoice') invoiceElement!: ElementRef;
  @Input() article: Articles = {};
  mouvements: StockHistory[] = [];
  sells: any[] = [];
  actualuser: Users = {};
  period:any;
  posprintoptions:PosPrintingOptions=this.appserv.getDefaultPrinterConfig();
  constructor(public appserv: AppservicesService, private stockserv: StockService,private articleserv: ArticlesService) { }

  ngOnInit() {
    this.actualuser = this.appserv.actualUser;
    this.getmouvements();
  }

  ionViewDidEnter(){
    this.periodicsell();
  }
  public generatePDF(): void {
  }

  closemodal() {
    this.appserv.closemodal();
  }

  getmouvements(){
    this.articleserv.periodicstockhistory({criteria:"monthly",service_id:this.article.service.id}).subscribe(
      response=>{
        console.log('periodicity data',response);
        if (response.message==="success" && response.status===200) {
          this.period=response.period;
          this.mouvements=response.data;
        }
        // this.mouvements=data;
      },
      error=>{
        //console.log(error);
        this.appserv.presentToast(`Erreur lors de la recuperation de l'historique des mouvements stock`,'warning');
      }
    );
  } 
  
  periodicsell(){
    this.articleserv.periodicsell({criteria:"monthly",service_id:this.article.service.id}).subscribe(
      response=>{
        console.log('periodicity sell',response);
        if (response.message==="success" && response.status===200) {
          this.sells=response.data;
        }
      },
      error=>{
        this.appserv.presentToast(`Erreur lors de la recuperation de l'historique des ventes`,'warning');
      }
    );}

    print(bloc:any){
      var win = window.open('','_blank','popup=1');
      win.document.write(`<html><head><title>impression</title><style>
       body {
         font-size: x-small;
         font-family:"Yu Gothic Medium","Yu Gothic",Verdana,"Berlin Sans FB","Gill Sans MT",system-ui;
       }
       table{
             width: 100%;
             border-collapse: collapse;
         }
         .header{
             border-style: none none dashed none;
             border-width: 1px;
         }
  
         .suheader{
             border-style: none none dashed none;
             border-width: 1px;
         }
         thead{
           font-size:11!important;
         }
         table tbody{
             border-style: none none dashed none;
             border-width: 1px;
             font-size:11!important;
         }
  
         tfoot{
             font-size:11!important;
         }
       .text-wrapped{
         word-wrap: break-word;
       }
       .text-right{
         text-align: right;
       }
       .font-size-10{
         font-size: 10px !important;
       }   
       .font-size-14{
         font-size: 14px !important;
       }
       .font-size-15{
        font-size: 15!important;
       } 
       .font-size-16{
         font-size: 16px !important;
       }
       .font-size-20{
        font-size:20px !important;
       }
       .font-bold-600{
         font-weight: 600;
       }  
       .bg-medium-clean{
        background: #c0c1c2;
        }
       .text-italic{
         font-style: italic;
       }
       .font-bold-500{
        font-weight: 500;
        }
       .text-left{
         text-align:left;
       }
       .details-invoice{
        display: table;
        border-collapse: collapse;
        width: 100%;
    }
    .details-invoice > * {
        display: table-row;
        // border: 1px solid black;
        padding: 5px;
        .details-invoice-tr{
            span{
                display: table-cell;
                margin-right: 10px;
                border: 0.5px solid black;
            }
        }
      }
   </style></head><body>`);
       win.document.write(document.getElementById('header-bloc').innerHTML);
       win.document.write(document.getElementById(bloc).innerHTML);
       win.document.write('</body></html>');
       win.print();
       win.close();
    }

}
