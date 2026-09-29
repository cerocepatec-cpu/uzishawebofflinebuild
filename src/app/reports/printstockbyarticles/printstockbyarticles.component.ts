import { Component, OnInit, Input } from '@angular/core';
import { PosPrintingOptions } from 'src/app/interfaces/posprintingoptions';
import { AppservicesService } from 'src/app/services/appservices.service';

@Component({
  selector: 'app-printstockbyarticles',
  templateUrl: './printstockbyarticles.component.html',
  styleUrls: ['./printstockbyarticles.component.scss'],
})
export class PrintstockbyarticlesComponent implements OnInit {
  @Input() criteria: any;
  @Input() datasent: any;
  posprintoptions: PosPrintingOptions = this.appserv.getDefaultPrinterConfig();
  constructor(public appserv: AppservicesService) {}

  ngOnInit() {
    console.log('data sent to print stock printer', this.datasent);
  }

  print() {
    if (this.criteria === 'stockbyarticles') {
      this.printToCart('stockbyarticles');
    }

    if (this.criteria === 'deposits') {
      this.printToCart('deposits');
    }

    if (this.criteria === 'sellreportbyarticles') {
      this.printToCart('sellreportbyarticles');
    }

    if (this.criteria === 'sellreportdepositsarticles') {
      this.printToCart('sellreportdepositsarticles');
    }

    if (this.criteria === 'sellreportagents') {
      this.printToCart('sellreportagents');
    }

    if (this.criteria === 'specificCustomers') {
      this.printToCart('specificCustomers');
    }
  }
  printToCart(bloc: string) {
    const win = window.open('', '_blank', 'popup=1');

    if (!win) {
      return;
    }

    win.document.write(`
<html>
<head>
<title>Impression</title>

<style>

@page{
  size:A4 portrait;
  margin:6mm;
}

body{
  font-family:
    Calibri,
    "Trebuchet MS",
    Arial,
    sans-serif;

  font-size:8.5px;
  color:#222;

  margin:0;
  padding:0;
}

/* ========================= */
/* TABLE ERP */
/* ========================= */

table{
  width:100%;
  border-collapse:collapse;
  border-spacing:0;
}

.table{
  width:100%;
  border-collapse:collapse;
}

.table thead th{

  background:linear-gradient(
    to bottom,
    #f8f8f8,
    #d8d8d8
  );

  color:#222;

  font-weight:700;

  border:1px solid #bdbdbd;

  padding:3px 4px;

  font-size:8px;

  white-space:nowrap;
}

.table tbody td{

  border:1px solid #d8d8d8;

  padding:2px 4px;

  font-size:8px;

  vertical-align:middle;
}

.table tbody tr:nth-child(odd){
  background:#ffffff;
}

.table tbody tr:nth-child(even){
  background:#f6f7f9;
}

/* ========================= */
/* ALIGNEMENT */
/* ========================= */

.text-left{
  text-align:left;
}

.text-center{
  text-align:center;
}

.text-right{
  text-align:right;
}

/* ========================= */
/* COULEURS */
/* ========================= */

.text-success{
  color:#198754;
  font-weight:700;
}

.text-danger{
  color:#dc3545;
  font-weight:700;
}

.bg-medium-clean{
  background:#e9ecef;
}

/* ========================= */
/* TYPO */
/* ========================= */

.font-size-9{
  font-size:7px !important;
}

.font-size-10{
  font-size:8px !important;
}

.font-size-14{
  font-size:10px !important;
}

.font-size-15{
  font-size:11px !important;
}

.font-size-16{
  font-size:12px !important;
}

.font-size-20{
  font-size:14px !important;
}

.font-bold-500{
  font-weight:500;
}

.font-bold-600{
  font-weight:600;
}

.text-italic{
  font-style:italic;
}

/* ========================= */
/* HEADER */
/* ========================= */

.header{
  border-bottom:1px dashed #999;
  margin-bottom:8px;
  padding-bottom:6px;
}

.suheader{
  border-bottom:1px dashed #999;
  margin-bottom:8px;
  padding-bottom:6px;
}

/* ========================= */
/* DETAILS */
/* ========================= */

.details-invoice{
  width:100%;
  border-collapse:collapse;
}

.details-invoice td,
.details-invoice th{
  border:1px solid #dcdcdc;
  padding:3px;
}

.details-invoice tr:nth-child(even){
  background:#f8f9fa;
}

/* ========================= */
/* OBSERVATION */
/* ========================= */

.table-observation{
  width:160px;
  max-width:160px;

  white-space:normal;

  word-break:break-word;
  overflow-wrap:break-word;

  font-size:7px;

  line-height:1.15;
}

/* ========================= */
/* IMPRESSION */
/* ========================= */

@media print{

  body{
    font-size:8px;
  }

  table{
    page-break-inside:auto;
  }

  tr{
    page-break-inside:avoid;
    page-break-after:auto;
  }

  thead{
    display:table-header-group;
  }

  tfoot{
    display:table-footer-group;
  }
}

</style>

</head>

<body>
`);

    const header = document.getElementById('header-bloc');
    const content = document.getElementById(bloc);

    if (header) {
      win.document.write(header.innerHTML);
    }

    if (content) {
      win.document.write(content.innerHTML);
    }

    win.document.write(`
</body>
</html>
`);

    win.document.close();
    win.focus();

    setTimeout(() => {
      win.print();
      win.close();
    }, 700);
  }
}
