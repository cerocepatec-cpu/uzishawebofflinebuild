import { Component, OnInit,Input, ElementRef, ViewChild } from '@angular/core';
import { PosPrintingOptions } from '../interfaces/posprintingoptions';
import { AppservicesService } from '../services/appservices.service';

@Component({
  selector: 'app-printproviderpayement',
  templateUrl: './printproviderpayement.component.html',
  styleUrls: ['./printproviderpayement.component.scss'],
})
export class PrintproviderpayementComponent implements OnInit {
   @ViewChild('payment_content') paymentContent! : ElementRef; 
@Input()actualPayment:any={};
@Input() duplicata:boolean;
posprintoptions:PosPrintingOptions=this.appserv.getDefaultPrinterConfig();
  constructor(public appserv:AppservicesService) { }

  ngOnInit() {
    console.log(this.actualPayment);
  }

  ionViewDidEnter(){
    this.printPaymentContent();
  }
  printPaymentContent(){
    var win = window.open('','_blank','popup=1');
    win.document.write(`<html><head><title>Payment Print</title><style>
    body {
      font-size: x-small;
      font-family:"Yu Gothic Medium","Yu Gothic",Verdana,"Berlin Sans FB","Gill Sans MT",system-ui;
    }
    table{
          table-layout: fixed;
          width: 100%;
          border-collapse: collapse;
          thead th:nth-child(1){
                  width: 50%;
                  text-align: left;
          } 
          thead th:nth-child(2){
                  width: 15%;
                  text-align: right;
          } 
          thead th:nth-child(3){
                  width: 15%;
                  text-align: right;
          } 
          thead th:nth-child(4){
                  width: 20%;
                  text-align: right;
          }
      }
      .header{
          border-style: none none dashed none;
          border-width: 1px;
      } 
      
      .suheader{
          border-style: none none dashed none;
          border-width: 1px;
      }
  
      table tbody{
          border-style: none none dashed none;  
          border-width: 1px;
      }
  
      tfoot{
          
      }
      tr.border-bottom-dashed{
        border-style:none none dashed none ;
        border-width: 1px;
        font-weight: 600;
    }
    
    .border-bottom-dashed{
        border-style:none none dashed none ;
        border-width: 1px;
        font-weight: 600;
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
    .font-size-20{
      font-size:20;
    }
    .font-size-30{
      font-size:30;
    }
    .font-bold-600{
      font-weight: 600;
    }
    
    .text-italic{
      font-style: italic;
    }
    .text-left{
      text-align:left;
    }
</style></head><body>`);
    win.document.write(this.paymentContent.nativeElement.innerHTML);
    win.document.write('</body></html>');
    win.print();
    win.close();
}

}
