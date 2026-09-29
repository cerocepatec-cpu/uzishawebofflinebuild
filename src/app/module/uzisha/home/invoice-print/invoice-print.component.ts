import { Component, OnInit, Input } from '@angular/core';
import { AppservicesService } from 'src/app/services/appservices.service';
import { ModalController } from '@ionic/angular';
import { Deposits } from 'src/app/interfaces/deposit';

@Component({
  selector: 'app-invoice-print',
  templateUrl: './invoice-print.component.html',
  styleUrls: ['./invoice-print.component.scss'],
})
export class InvoicePrintComponent implements OnInit {
  @Input() invoice: any;
  @Input() mode: any;
  @Input() actualdeposit: Deposits = {};
  posprintoptions: any = this.appserv.getDefaultPrinterConfig();
  today: any = this.appserv.defaultdate();
  defaultmoney: any = this.appserv.getDefaultmoney();
  actualEse: any = this.appserv.getactualEse();

  typeInvoice: string = 'model3';

  constructor(
    public appserv: AppservicesService,
    private modalCtrl: ModalController
  ) {}

  ngOnInit() {
    this.typeInvoice = 'model3';
    console.log('invoice to print', this.invoice);
    this.invoice.details.forEach((detail: any) => {
      if (!detail.subservices) {
        detail.subservices = [];
      }
    });
  }

  ionViewDidEnter() {
    this.printToCart();
  }

  hasWithdrawDetails(): boolean {
    const details = this.invoice?.details || [];

    return details.some(
      (detail: any) => Number(detail.quantity_to_withdraw || 0) > 0
    );
  }

  getWithdrawTotal(): number {
    const details = this.invoice?.details || [];

    return details.reduce((sum: number, detail: any) => {
      return sum + Number(detail.quantity_to_withdraw || 0);
    }, 0);
  }
  cancel() {
    return this.modalCtrl.dismiss(null, 'printed');
  }

  printToCart() {
    const content = document.getElementById('invoiceOne');

    if (!content) return;

    const isDoubleCopy = this.posprintoptions?.invoiceDoubleCopy === true;

    // 🔥 Fonction pour injecter CLIENT / SOUCHE
    const buildCopy = (label: string) => {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = content.innerHTML;

      const moodEl = wrapper.querySelector('#invoice_copy_mood');
      if (moodEl) {
        moodEl.textContent = label;
      }

      return wrapper.innerHTML;
    };

    const firstCopy = buildCopy('CLIENT');

    const secondCopy = `
    <div style="height:5mm;"></div>
    <div style="text-align:center;font-size:10px;">---------------- COUPER ICI ----------------</div>
    <div style="height:5mm;"></div>
    ${buildCopy('SOUCHE')}
  `;

    var win = window.open('', '_blank', 'popup=1');

    win.document.write(`<html><head><title>Invoice Print.</title><style>
    html body {
      margin: 0 !important;
      padding: 0 !important;
      font-size:12px !important;
    }
   table{
         table-layout: fixed;
         width: 100%;
     }
     tfoot{
      font-size:12px !important;
     }
     .invoice_number{
      font-size:10px !important;
     }
     .header{
         border-style: none none dashed none;
         border-width: 1px;
         font-size:11px !important;
     }

     .suheader{
         border-style: none none dashed none;
         border-width: 1px;
     }
     table tbody{
         border-style: none none dashed none;
         border-width: 1px;
         font-size:12px !important;
     }

     tr.border-bottom-dashed{
       border-style:none none dashed none ;
       border-width: 1px;
    }
     td.border-bottom-dashed{
       border-style:none none dashed none ;
       border-width: 1px;
    }

   .border-bottom-dashed{
       border-style:none none dashed none ;
       border-width: 1px;
    }
   .text-wrapped{
     word-wrap: break-word;
   }
   .text-right{
     text-align: right;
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
   .text-center{
     text-align:center;
   }
    tfoot .border-bottom-dashed{
       border-style:none none dashed none ;
       border-width: 1px;
     }
 </style></head><body>`);

    // 🔥 Injection des copies
    win.document.write(firstCopy);
    if (isDoubleCopy) {
      win.document.write(secondCopy);
    }

    win.document.write('</body></html>');
    win.print();
    win.close();

    this.appserv.modalCtrl.dismiss(this.invoice, 'printed');
  }

  isFullWithdraw(detail: any): boolean {
    return (
      Number(detail.quantity || 0) === Number(detail.quantity_to_withdraw || 0)
    );
  }
}
