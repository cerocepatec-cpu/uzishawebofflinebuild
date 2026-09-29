import { Injectable } from '@angular/core';
import { ElementRef, ViewChild } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import {
  ModalController,
  ToastController,
  ActionSheetController,
  AlertController,
  LoadingController,
  NavController,
  Platform,
} from '@ionic/angular';
import { Users } from '../interfaces/users';
import { PricesCategories } from '../interfaces/pricescategories';
import { Share } from '@capacitor/share';
import { FormBuilder } from '@angular/forms';
import { ScanResult } from '@capacitor-community/bluetooth-le';
import { ReportsalesComponent } from '../articles/reportsales/reportsales.component';
import { Enterprise } from '../interfaces/enterprise';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
pdfMake.vfs = pdfFonts.pdfMake.vfs;
import * as XLSX from 'xlsx';
import { FileSharer } from '@byteowls/capacitor-filesharer';
import { DatepickerComponent } from '../reports/datepicker/datepicker.component';
import { ScanbarcodeComponent } from '../articles/scanbarcode/scanbarcode.component';
import { Invoice } from '../interfaces/invoices';
import { PosPrintingOptions } from '../interfaces/posprintingoptions';
import { Money } from '../interfaces/money';
import { articlePaginator } from '../interfaces/articlespaginator';
import { OrbitEncoder } from 'orbit-encoder/lib/OrbitEncoder';
import { Tubs } from '../interfaces/tubs';
import { Mouvement } from '../interfaces/mouvement';
import { TransfertFound } from '../interfaces/transfert';
import { ChatComponent } from '../chat/chat.component';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AppservicesService {
  @ViewChild('invoice') invoiceElement!: ElementRef;
  printersetup: PosPrintingOptions = {};
  posprinterformat: any;
  public connectedDevices: ScanResult[] = [];
  isopenchatmodal = false;

  public apiUrl = environment.laravelServerApiUrl;
  public laravelApi = environment.laravelServerUrl;
  public imgUrl: string = environment.laravelImgUrl;
  public urlimgupload = environment.laravelUrlImgUpload;

  public actualUser: Users = {};
  public actualEse: Enterprise = {};
  public today = new Date();
  public actualMenu: any = {};
  localApiUrl = '';
  isConnected: boolean = false;
  showLoader = true;
  pdfojb = null;
  defaultmoney: Money = {};
  shouldrefreshlist = false;
  public internet: any;
  public localpassword = 'Cero-Admin@127.0.0.1=>8000=>password';
  public counter = 0;
  public version = 'Cero Uzisha V.2.0';
  showtext = true;
  showsearchwelcome = false;
  readonlyMode = false;

  constructor(
    public route: NavController,
    public formbuild: FormBuilder,
    private toastCtrl: ToastController,
    public http: HttpClient,
    public modalCtrl: ModalController,
    public actionsheetctrl: ActionSheetController,
    public alertctrl: AlertController,
    public loadctrl: LoadingController,
    public plateform: Platform
  ) {
    // this.getapiurl();
    this.getactualmenu();
  }

  initSanctumSession() {
    return this.http.get(this.laravelApi + '/sanctum/csrf-cookie', {
      withCredentials: true,
    });
  }
  setReadonlyMode(value: boolean) {
    this.readonlyMode = value;
  }

  isReadonlyMode(): boolean {
    return this.readonlyMode;
  }
  generateProfitPasswords(): string[] {
    const passwords: string[] = [];

    for (let i = -2; i <= 2; i++) {
      const date = new Date();
      date.setMinutes(date.getMinutes() + i);

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hour = String(date.getHours()).padStart(2, '0');
      const minute = String(date.getMinutes()).padStart(2, '0');

      passwords.push(`cero-profi${year}${month}${day}${hour}${minute}`);
    }

    return passwords;
  }

  changeActualMenu(menu: any) {
    localStorage.setItem('actual_menu', JSON.stringify(menu));
    this.actualMenu = menu;
  }
  logout() {
    return this.http.post(
      this.apiUrl + `/users/logout`,
      {},
      { withCredentials: true }
    );
  }
  checkSession() {
    return this.http.get(`/users/me`, {
      withCredentials: true,
    });
  }

  getactualmenu() {
    const records = localStorage.getItem('actual-menu');
    if (records !== null) {
      this.actualMenu = JSON.parse(records);
    }
    return this.actualMenu;
  }
  /**
   *
   * Data Encryptions methods
   */
  base64ToBytes(base64: any): Uint8Array {
    const binString: any = atob(base64);
    return Uint8Array.from(binString, (m: any) => m.codePointAt(0));
  }

  bytesToBase64(bytes: any): string {
    const binString = Array.from(bytes, (byte: any) =>
      String.fromCodePoint(byte)
    ).join('');
    return btoa(binString);
  }

  setbytesToBase64(text: any) {
    const response = this.bytesToBase64(new TextEncoder().encode(text));
    return response;
  }

  getbase64ToBytes(base64content: any) {
    const response = new TextDecoder().decode(
      this.base64ToBytes(base64content)
    );
    return response;
  }

  /**
   *
   * End data encryptions methods
   */
  defaultdate() {
    return new Date().toISOString().substring(0, 10);
  }

  isMyDeviceConnected() {
    let value: boolean;
    const records = localStorage.getItem('online');
    if (records !== null) {
      value = JSON.parse(records);
    }
    return true;
  }

  ChangeConnectivity(data: boolean) {
    localStorage.setItem('online', JSON.stringify(data));
  }

  getlocalserversetup() {}

  myTubs(user: any): Observable<Tubs[]> {
    return this.http.get<Tubs[]>(this.apiUrl + '/funds/mines/' + user);
  }
  newtubapi(tub: Tubs): Observable<Tubs> {
    return this.http.post<Tubs>(this.apiUrl + '/funds', tub);
  }

  editTubapi(tub: Tubs): Observable<Tubs> {
    return this.http.patch<Tubs>(this.apiUrl + '/funds/update/' + tub.id, tub);
  }
  resetTub(data: any): Observable<any> {
    return this.http.post<any>(this.apiUrl + '/funds/reset', data);
  }
  deleteTubapi(tubid: any) {
    return this.http.delete(this.apiUrl + '/funds/delete/' + tubid);
  }
  deleterequesthistory(data: any): Observable<any> {
    return this.http.delete<any>(
      this.apiUrl + '/request_history/delete/' + data.id,
      data
    );
  }
  getlistmouvementsbyfund(id: number): Observable<Mouvement[]> {
    return this.http.get<Mouvement[]>(
      this.apiUrl + '/request_history/byfund/' + id
    );
  }
  //Transfert Founds
  newtransfert(data: any): Observable<TransfertFound> {
    return this.http.post<TransfertFound>(
      this.apiUrl + '/transfertfound',
      data
    );
  }
  newoperation(mouv: Mouvement): Observable<Mouvement> {
    return this.http.post<Mouvement>(this.apiUrl + '/request_history', mouv);
  }
  getTransfertForaTub(data: any): Observable<TransfertFound[]> {
    return this.http.post<TransfertFound[]>(
      this.apiUrl + '/transfertfound/tubsender',
      data
    );
  }

  getalltransfert(data: any): Observable<TransfertFound[]> {
    return this.http.get<TransfertFound[]>(
      this.apiUrl + '/transfertfound/enterprise/' + data
    );
  }

  deletetransfer(data: any): Observable<any> {
    return this.http.delete<any>(
      this.apiUrl + '/transfertfound/delete/' + data.id,
      data
    );
  }

  numberToLetters(nombre: any) {
    const unite = [
      '',
      'un',
      'deux',
      'trois',
      'quatre',
      'cinq',
      'six',
      'sept',
      'huit',
      'neuf',
    ];
    const dizaine = [
      '',
      'dix',
      'vingt',
      'trente',
      'quarante',
      'cinquante',
      'soixante',
      'soixante-dix',
      'quatre-vingt',
      'quatre-vingt-dix',
    ];
    const millieme = [
      '',
      'mille',
      'deux milles',
      'trois milles',
      'quatre milles',
      'cinq milles',
      'six milles',
      'sept milles',
      'huit milles',
      'neuf milles',
      'dix milles',
    ];

    if (nombre === 0) {
      return 'zéro';
    }

    if (nombre < 0 || nombre > 999) {
      return '';
    }

    let resultat = '';

    // Traitement des centaines
    const centaines = Math.floor(nombre / 100);
    if (centaines > 0) {
      resultat += unite[centaines] + ' cent ';
      nombre %= 100;
    }

    // Traitement des dizaines
    const dizaines = Math.floor(nombre / 10);
    const unitesRestantes = nombre % 10;

    if (dizaines > 1) {
      resultat += dizaine[dizaines];
      if (unitesRestantes > 0) {
        resultat += '-' + unite[unitesRestantes];
      }
    } else if (dizaines === 1) {
      resultat += dizaine[10 + unitesRestantes];
    } else if (unitesRestantes > 0) {
      resultat += unite[unitesRestantes];
    }

    return resultat.trim();
  }

  numberToLetters2(num: any) {
    const a = [
      '',
      'un',
      'deux',
      'trois',
      'quatre',
      'cinq',
      'six',
      'sept',
      'huit',
      'neuf',
      'dix',
      'onze',
      'douze',
      'treize',
      'quatorze',
      'quinze',
      'seize',
      'dix-sept',
      'dix-huit',
      'dix neuf',
    ];
    const b = [
      '',
      '',
      'vingt',
      'trente',
      'quarante',
      'cinquante',
      'soixante',
      'septante',
      'quatre-vingt',
      'nonante',
    ];

    if ((num = num.toString()).length > 9) return 'overflow';
    const n: any = ('000000000' + num)
      .substring(-9)
      .match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);

    if (!n) return null;

    let str: any = '';
    str +=
      n[1] != '0'
        ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'crore'
        : '';
    str +=
      n[2] != '0'
        ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'lakh'
        : '';
    str +=
      n[3] != '0'
        ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'mille'
        : '';
    str +=
      n[4] != '0'
        ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'cent'
        : '';
    str +=
      n[5] != '0'
        ? (str != '' ? 'et' : '') +
          (a[Number(n[5])] || b[n[5][0]] + a[n[5][1]]) +
          'only'
        : 'only';

    return str == 'only' ? '' : str.toUpperCase();
  }

  setfocus(el: string) {
    //document.getElementById(`${el}`).focus();
  }

  getDateTime() {
    let data =
      this.today.getFullYear() +
      '-' +
      this.today.getMonth() +
      '-' +
      this.today.getDay() +
      ':' +
      this.today.getHours() +
      ':' +
      this.today.getMinutes() +
      ':' +
      this.today.getSeconds();
    return data;
  }
  getUUID(criteria: string) {
    let min = 1,
      max = 10;
    let min2 = 10,
      max2 = 20;
    let data =
      criteria +
      this.today.getFullYear() +
      this.today.getUTCMonth() +
      this.today.getUTCDay() +
      '.' +
      this.today.getMinutes() +
      this.today.getSeconds() +
      '.' +
      'C' +
      (Math.floor(Math.random() * (max - min + 1)) + min) +
      (Math.floor(Math.random() * (max2 - min2 + 1)) + min2);
    return data;
  }

  isEseActivated() {
    return this.actualEse.status === 'enabled' ? true : false;
  }

  getDefaultmoney() {
    let data: any[] = [];
    const records = localStorage.getItem('newmoneys');
    if (records !== null) {
      data = OrbitEncoder.decode(records);
    }

    const response = data.find((m) => m.principal == 1);
    if (response) {
      this.defaultmoney = response;
    }
    return this.defaultmoney;
  }

  /**
   * general methods
   */
  async getDatesForm() {
    let dateFrom = '';
    let dateTo = '';
    const modal = await this.periodicfilter();
    modal.present();

    const { data, role } = await modal.onWillDismiss();
    if (role == 'selected') {
      dateFrom = data.from;
      dateTo = data.to;
    }
    return { from: dateFrom, to: dateTo };
  }
  async SetDefaultPrinterConfig() {
    //setup printer
    this.printersetup.adresse = true;
    this.printersetup.autorisation_fct = true;
    this.printersetup.category = true;
    this.printersetup.description = true;
    this.printersetup.logo = true;
    this.printersetup.mail = true;
    this.printersetup.name = true;
    this.printersetup.national_identification = true;
    this.printersetup.num_impot = true;
    this.printersetup.phone = true;
    this.printersetup.rccm = true;
    this.printersetup.uuid = true;
    this.printersetup.vat_rate = true;
    this.printersetup.website = false;
    this.printersetup.customerName = true;
    this.printersetup.netToPay = true;
    this.printersetup.totalht = true;
    this.printersetup.back = false;
    this.printersetup.reduction = false;
    this.printersetup.invoicefooter = true;
    this.printersetup.totalPoints = true;
    this.printersetup.tva = true;
    this.printersetup.invoiceDoubleCopy = false;

    localStorage.setItem('printersetup', JSON.stringify(this.printersetup));

    //format printer
    localStorage.setItem('posprinterformat', 'pos');
  }

  getDefaultPrinterConfig() {
    //setup printer
    const records = localStorage.getItem('printersetup');
    if (records !== null) {
      this.printersetup = JSON.parse(records);
    } else {
      this.SetDefaultPrinterConfig();
    }
    return this.printersetup;
  }

  getPrinterDefaultObject() {
    return {
      adresse: true,
      autorisation_fct: true,
      category: true,
      description: true,
      logo: true,
      mail: true,
      name: true,
      national_identification: true,
      num_impot: true,
      phone: true,
      rccm: true,
      uuid: true,
      vat_rate: true,
      website: false,

      customerName: true,
      netToPay: true,
      totalht: true,
      back: false,
      reduction: false,
      invoicefooter: true,
      totalPoints: true,
      tva: true,
      invoiceDoubleCopy: true,

      totalReceived: true,
      phoneNumber: true,
      totalBonus: true,
      totalCautions: true,
      cashMode: true,
      bankMode: true,
      mobileMode: true,

      baseFontSizePx: 12,
      baseLineHeight: 1.35,
      receiptWidth: '100%',
      pageMarginMm: 1,
      bodyPaddingMm: 1,
      dividerMarginYpx: 8,
      itemPaddingBottomPx: 7,
      summaryRowPaddingYpx: 3,

      baseFontFamily: 'Arial, Helvetica, sans-serif',
      baseFontWeight: 500,

      brandFontSizePx: 11,
      brandFontWeight: 800,
      brandLetterSpacingPx: 0.4,

      copyBadgeFontSizePx: 11,
      copyBadgeFontWeight: 800,
      copyBadgePaddingYpx: 3,
      copyBadgePaddingXpx: 6,
      copyBadgeBorderPx: 1.6,

      invoiceTitleFontSizePx: 12,
      invoiceTitleFontWeight: 800,
      invoiceTitleLetterSpacingPx: 0.5,

      invoiceNoFontSizePx: 12,
      invoiceNoFontWeight: 700,

      metaFontSizePx: 11,
      metaSpacingYpx: 1,
      dividerThicknessPx: 1.5,

      tableHeaderFontSizePx: 11,
      tableHeaderFontWeight: 800,

      itemNameFontSizePx: 12,
      itemNameFontWeight: 700,
      itemMetaFontSizePx: 11,
      itemTotalFontWeight: 800,

      summaryFontSizePx: 11,
      totalBoxFontSizePx: 13,
      totalBoxPaddingYpx: 5,
      totalBoxBorderPx: 1.5,

      infoFontSizePx: 11,
      footerMessageFontSizePx: 11,
      footerMessageFontWeight: 700,
      thanksFontSizePx: 12,
      thanksFontWeight: 800,
      versionFontSizePx: 9,

      cutSpaceMm: 14,
      cutSpaceSmallMm: 4,
      cutLineFontSizePx: 10,
      cutLineFontWeight: 700,
      cutLineLetterSpacingPx: 0.5,
      paperWidthMm: 80,
    };
  }
  getDefaultFormatPrinter() {
    //format printer
    const records = localStorage.getItem('posprinterformat');
    if (records !== null) {
      this.posprinterformat = records;
    } else {
      this.SetDefaultPrinterConfig();
    }
    return this.posprinterformat;
  }

  restOfflineData() {
    localStorage.removeItem('syncingInvoices');
    localStorage.removeItem('syncingStockHistories');
    localStorage.removeItem('syncingPayments');
    localStorage.removeItem('syncingDebts');
    localStorage.removeItem('syncingCustomers');
    localStorage.removeItem('syncingExpenditures');
    localStorage.removeItem('syncingEntries');
  }
  /**
   * BarcodeScanner
   */
  async startScan() {
    const modal = await this.modalCtrl.create({
      component: ScanbarcodeComponent,
    });
    return modal;
  }

  printA4invoice(invoice: Invoice, services: any) {
    const docdef = {
      pageSize: 'A4',
      pageOrientation: 'portrait',
      pageMargins: [20, 10, 40, 60],
      content: [
        {
          fontSize: 12,
          alignement: 'justify',
          columns: [
            { text: `${this.getactualEse().name} \n \n`, style: 'header' },
            { qr: 'her will be the id of the invoice', alignment: 'right' },
          ],
        },
        {
          text: `FACTURE DE VENTE`,
          style: 'header underline',
          fontSize: 20,
        },
        {
          text: '------',
          style: 'line',
        },
        {
          columns: [
            {
              text: `${this.getactualEse().adresse},${
                this.getactualEse().description
              },${this.getactualEse().rccm},${
                this.getactualEse().national_identification
              },${this.getactualEse().phone}`,
              style: 'lowercase',
              alignment: 'left',
            },
            {
              text: `NUMERO FACTURE ${invoice.id} \n ORDRE ${
                invoice.id
              } \n Imprimée le ${this.today.toLocaleDateString(
                'fr'
              )} à ${this.today.getHours()}h ${this.today.getMinutes()}min ${this.today.getSeconds()}s \n \n`,
              bold: true,
              alignment: 'right',
            },
          ],
        },
        {
          alignement: 'left',
          columns: [
            [
              { text: 'INFORMATIONS CLIENT \n \n', style: 'defaultbackground' },
              {
                columns: [
                  [
                    { text: 'NOM CLIENT', fillColor: '#eeeee' },
                    { text: `${invoice.customer.customerName}` },
                  ],
                  [
                    { text: 'ADRESSE' },
                    { text: `${invoice.customer.adress}` },
                    { text: `Tél.${invoice.customer.phone} \n \n` },
                  ],
                ],
              },
            ],
            [
              { text: 'PAIEMENT & LIVRAISON \n \n', alignment: 'right' },
              {
                text: 'Mode de paiement \n \n',
                alignment: 'right',
              },
              { text: 'Mode de livraison \n \n', alignment: 'right' },
            ],
          ],
        },
        {
          table: {
            widths: [20, 300, '*', '*', '*'],
            headerRows: 1,
            body: [
              [
                {
                  bold: true,
                  style: 'defaultbackground',
                  border: [false, false, false, false],
                  text: 'N°',
                },
                {
                  bold: true,
                  style: 'defaultbackground',
                  border: [false, false, false, false],
                  text: 'Désignation',
                },
                {
                  bold: true,
                  style: 'defaultbackground',
                  border: [false, false, false, false],
                  text: 'Qté',
                },
                {
                  bold: true,
                  style: 'defaultbackground',
                  border: [false, false, false, false],
                  text: 'P.U',
                },
                {
                  bold: true,
                  style: 'defaultbackground',
                  border: [false, false, false, false],
                  text: 'Total',
                },
              ],

              // [services],
              [
                {
                  border: [false, false, false, false],
                  text: 'SOUS TOTAL',
                  colSpan: 4,
                  alignment: 'right',
                },
                {},
                {},
                {},
                { border: [false, false, false, false], text: '250000' },
              ],
              [
                {
                  border: [false, false, false, false],
                  text: 'TVA',
                  colSpan: 4,
                  alignment: 'right',
                },
                {},
                {},
                {},
                { border: [false, false, false, false], text: '250000' },
              ],
              [
                {
                  border: [false, false, false, false],
                  text: 'REDUCTION',
                  colSpan: 4,
                  alignment: 'right',
                },
                {},
                {},
                {},
                { border: [false, false, false, false], text: '250000' },
              ],
              [
                {
                  border: [false, false, false, false],
                  text: 'TOTAL HT',
                  colSpan: 4,
                  alignment: 'right',
                },
                {},
                {},
                {},
                { border: [false, false, false, false], text: '250000' },
              ],
              [
                {
                  border: [false, false, false, false],
                  text: 'NET A PAYER',
                  colSpan: 4,
                  alignment: 'right',
                  bold: true,
                  fontSize: 14,
                },
                {},
                {},
                {},
                {
                  border: [false, false, false, false],
                  fillColor: '#0xF3A082',
                  text: '250000',
                },
              ],
            ],
          },
        },
        {
          text: '\n \n',
        },
        {
          text: `${this.getactualEse().invoicefooter}`,
          style: 'footer',
        },
      ],
      styles: {
        header: {
          fontSize: 16,
          bold: true,
          alignment: 'left',
        },
        underline: {
          decoration: 'underline',
          lineHeight: 2,
        },
        subheader: {
          fontSize: 14,
        },
        footerdate: {
          alignment: 'center',
        },
        footer: {
          alignment: 'center',
          fontSize: 9,
          bold: true,
          padding: 10,
          widths: 100,
          fillColor: '#0xF3A082',
        },
        lowercase: {},
        line: {
          color: '#0xF3A082',
          bold: true,
          fontSize: 30,
          widths: 300,
        },
        defaultbackground: {
          fillColor: '#0xF3A082',
        },
      },
    };
    this.pdfojb = pdfMake.createPdf(docdef);
    return this.pdfojb;
  }
  async printinvoice(pdfojb: any, filenamesent: string) {
    // window.open();

    const EseName = this.getactualEse().name?.replace(' ', '');
    const filename = `${filenamesent}_${EseName}_${this.today.toLocaleDateString()}.${this.today.getMilliseconds()}.pdf`;

    const actionsheet = await this.actionsheetctrl.create({
      header: 'Voulez-vous?',
      mode: 'ios',
      translucent: true,
      buttons: [
        {
          text: 'Partager',
          handler: async () => {
            //getting base64 format and share
            pdfojb.getBase64((base64: any) => {
              FileSharer.share({
                filename: `${filename}`,
                base64Data: base64,
                contentType: 'application/pdf',
              });
            });
          },
        },
        {
          text: 'Télecharger',
          handler: () => {
            if (this.plateform.is('hybrid')) {
              //getting base64 format and share
              pdfojb.getBase64((base64: any) => {
                FileSharer.share({
                  filename: `${filename}`,
                  base64Data: base64,
                  contentType: 'application/pdf',
                });
              });
            } else {
              pdfojb.download(`${filename}`);
              this.presentToast(`Fichier télechargé avec succès`, 'success');
            }
          },
        },
        {
          text: 'Ouvrir',
          handler: () => {
            if (this.plateform.is('hybrid')) {
            } else {
              pdfojb.open();
            }
          },
        },
        {
          text: 'Imprimer',
          handler: () => {
            pdfojb.print();
          },
        },
        {
          text: 'Annuler',
          role: 'cancel',
        },
      ],
    });
    actionsheet.present();
  }

  /**
   * action sheet on pdf file
   */
  async pdfaction(pdfojb: any, filenamesent: string) {
    const EseName = this.getactualEse().name?.replace(' ', '');
    const filename = `${filenamesent}_${EseName}_${this.today.toLocaleDateString()}.${this.today.getMilliseconds()}.pdf`;

    const actionsheet = await this.actionsheetctrl.create({
      header: 'Voulez-vous?',
      mode: 'ios',
      translucent: true,
      buttons: [
        {
          text: 'Partager',
          handler: async () => {
            //getting base64 format and share
            pdfojb.getBase64((base64: any) => {
              FileSharer.share({
                filename: `${filename}`,
                base64Data: base64,
                contentType: 'application/pdf',
              });
            });
          },
        },
        {
          text: 'Télecharger',
          handler: () => {
            if (this.plateform.is('hybrid')) {
              //getting base64 format and share
              pdfojb.getBase64((base64: any) => {
                FileSharer.share({
                  filename: `${filename}`,
                  base64Data: base64,
                  contentType: 'application/pdf',
                });
              });
            } else {
              pdfojb.download(`${filename}`);
              this.presentToast(`Fichier télechargé avec succès`, 'success');
            }
          },
        },
        {
          text: 'Ouvrir',
          handler: () => {
            if (this.plateform.is('hybrid')) {
            } else {
              pdfojb.open();
            }
          },
        },
        {
          text: 'Imprimer',
          handler: () => {
            pdfojb.print();
          },
        },
        {
          text: 'Annuler',
          role: 'cancel',
        },
      ],
    });
    actionsheet.present();
  }

  /**
   * convert english date in fr
   */
  frdate(englishdate: any) {
    // Parse the date string into a Date object
    var date = new Date(englishdate);
    date.setDate(date.getDate());

    // Convert the date to French format
    var frenchDate = date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: '2-digit',
    });

    return frenchDate;
  }

  /**
   * Periodic filter dates modal
   */
  async periodicfilter() {
    const modal = await this.modalCtrl.create({
      component: DatepickerComponent,
      cssClass: 'modal-border-radius-20',
    });
    return modal;
  }

  async openchatpage() {
    const modal = await this.modalCtrl.create({
      component: ChatComponent,
      cssClass: 'modal-border-radius-20 modal-align-right',
    });
    modal.present();
  }

  canDismiss = async () => {
    this.isopenchatmodal = false;
  };

  /**
   * Excel export method
   */
  exportInToExcel(sheetdata: any, booktype: any, name: string) {
    let EseName = this.getactualEse().name?.replace(' ', '');
    let workbook = XLSX.utils.book_new();
    let worksheet = XLSX.utils.aoa_to_sheet(sheetdata);
    XLSX.utils.book_append_sheet(workbook, worksheet);
    //sharing file
    let filebase64 = XLSX.write(workbook, {
      type: 'base64',
      bookType: booktype,
    });
    FileSharer.share({
      filename: `${name}_${EseName}.${booktype}`,
      base64Data: filebase64,
      contentType: 'application/vnd.ms-excel',
    });
  }

  /**
   * Pdf maker method
   */
  pdftabledownload(
    tbBody: any,
    title: string,
    subtitle: string,
    pageorientation: string,
    pagesize: string
  ) {
    const docdef = {
      pageSize: pagesize,
      pageOrientation: pageorientation,
      pageMargins: [20, 10, 40, 60],
      content: [
        {
          text: `${this.getactualEse().name}`,
          style: 'header',
        },
        {
          text: `${this.getactualEse().phone}`,
          style: 'header',
        },
        {
          text: `${this.getactualEse().adresse}`,
          style: 'header',
        },
        { text: title, style: 'header', margin: [0, 15] },
        { text: subtitle, margin: [0, 10] },
        {
          text: `Imprimée le ${this.today.toLocaleDateString(
            'fr'
          )} à ${this.today.getHours()}h ${this.today.getMinutes()}min ${this.today.getSeconds()}s`,
          alignment: 'right',
          italics: true,
          fontSize: 9,
          bold: true,
        },
        {
          text: `par ${this.getactualuser().user_name}`,
          alignment: 'right',
          italics: true,
          fontSize: 9,
          bold: true,
          margin: [0, 5],
        },
        {
          table: {
            body: tbBody,
          },
        },
      ],
      styles: {
        header: {
          fontSize: 16,
          bold: true,
          alignment: 'left',
        },
        subheader: {
          fontSize: 14,
        },
        footerdate: {
          alignment: 'center',
        },
      },
    };
    this.pdfojb = pdfMake.createPdf(docdef);
    return this.pdfojb;
  }

  exportlinearpdf(
    tbBody: any,
    title: string,
    subtitle: string,
    pageorientation: string,
    pagesize: string
  ) {
    const docdef = {
      pageSize: pagesize,
      pageOrientation: pageorientation,
      pageMargins: [20, 10, 40, 60],
      content: [
        {
          text: `${this.getactualEse().name}`,
          style: 'header',
        },
        {
          text: `${this.getactualEse().phone}`,
          style: 'header',
        },
        {
          text: `${this.getactualEse().adresse}`,
          style: 'header',
        },
        { text: title, style: 'header', margin: [0, 15] },
        { text: subtitle, margin: [0, 10] },
        {
          text: `Imprimée le ${this.today.toLocaleDateString(
            'fr'
          )} à ${this.today.getHours()}h ${this.today.getMinutes()}min ${this.today.getSeconds()}s`,
          alignment: 'right',
          italics: true,
          fontSize: 9,
          bold: true,
        },
        {
          text: `par ${this.getactualuser().user_name}`,
          alignment: 'right',
          italics: true,
          fontSize: 9,
          bold: true,
          margin: [0, 5],
        },
        {
          table: {
            body: tbBody,
          },
        },
      ],
      styles: {
        header: {
          fontSize: 16,
          bold: true,
          alignment: 'left',
        },
        subheader: {
          fontSize: 14,
        },
        footerdate: {
          alignment: 'center',
        },
      },
    };
    this.pdfojb = pdfMake.createPdf(docdef);
    return this.pdfojb;
  }

  /**
   * IndexedDb
   */
  getindexdb() {
    let response = { db: '', message: '' };
    const indexedb = window.indexedDB;

    const request = indexedb.open('ceroUzisha', 1);

    request.onerror = (event: any) => {
      console.error(
        `Erreur de création de base de données: ${event.target.errorCode}`
      );
      response.message = 'error';
    };

    request.onsuccess = (event: any) => {
      response.db = event.target.result;
      response.message = 'success';
    };

    return response;
  }

  /**
   * GENERAL METHODS
   */
  async closemodal() {
    this.modalCtrl.dismiss();
  }

  async generalsearch(
    event: any,
    arraylookup: any[],
    key1: any,
    key2?: any,
    key3?: any,
    key4?: any
  ): Promise<any[]> {
    let results: any[] = [];
    const k1 = key1;
    results = arraylookup.filter((k1) => k1.toLowerCase().indexOf(event) > -1);
    return results;
  }

  getconnectdevices() {
    const records = localStorage.getItem('connectedDevices');
    if (records !== null) {
      this.connectedDevices = JSON.parse(records);
    }
    return this.connectedDevices;
  }

  async sharedata(title: any, msg: any, url: any) {
    await Share.share({
      title: title,
      text: msg,
      url: url,
    });
  }

  async sendmail() {
    window.location.href =
      'mailto:contact@cerouzisha.com?subject=Besoin%20d%27assistance&cc=contact@cerocepa.com&body=Bonjour%20ch%C3%A8re%20%C3%A9quipe%20CERO%20UZISHA.%20J%27ai%20besoin%20de%20votre%20assistance%20en:';
  }

  getactualuser() {
    const records = localStorage.getItem('actualUser');
    if (records !== null) {
      this.actualUser = OrbitEncoder.decode(records);
    }

    return this.actualUser;
  }

  getactualEse() {
    const records = localStorage.getItem('actualEnterprise');
    if (records !== null) {
      this.actualEse = OrbitEncoder.decode(records);
    }

    return this.actualEse;
  }

  getapiurl() {
    const records = localStorage.getItem('apiUrl');
    if (records !== null) {
      this.apiUrl = JSON.parse(records) + '/api';
      this.imgUrl = JSON.parse(records) + '/app/uploads/';
      this.urlimgupload = JSON.parse(records) + '/app/upload.php';
    }

    return this.apiUrl;
  }

  async presentToast(msg: string, colorsent: string = '') {
    const toast = await this.toastCtrl.create({
      mode: 'ios',
      position: 'bottom',
      color: `${colorsent}`,
      buttons: [{ text: 'Annuler' }],
      message: msg,
      duration: 3000,
    });
    toast.present();
  }

  /**
   *
   * USERS
   */
  login(credentials: any): Observable<any> {
    // return this.http.post(`https://reqres.in/api/login`,credentials);
    return this.http.post(`https://reqres.in/api/login`, credentials);
  }

  gotoanypaginationurl(url: string): Observable<articlePaginator> {
    return this.http.get<articlePaginator>(url);
  }

  getusers(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl + '/users');
  }
  /**
   * SERVICES / ARTICLES METHODS
   */

  //prices category
  newpricecategory(pricing: any): Observable<PricesCategories> {
    return this.http.post<PricesCategories>(
      this.apiUrl + '/pricescategories',
      pricing
    );
  }

  removepricingfromapi(price: any): Observable<any> {
    return this.http.delete<any>(
      this.apiUrl + '/pricescategories/delete/' + price
    );
  }

  //DOCUMENTS TYPES FOR STOCK HISTORY
  getalllistdocuments(enterpriseid: any): Observable<DocumentType[]> {
    return this.http.get<DocumentType[]>(
      this.apiUrl + '/typesdocuments/enterprise/' + enterpriseid
    );
  }

  addnewdocument(data: any): Observable<DocumentType> {
    return this.http.post<DocumentType>(this.apiUrl + '/typesdocuments', data);
  }

  async getdatesfilter() {
    const modal = this.modalCtrl.create({
      component: ReportsalesComponent,
    });
    (await modal).present();
  }

  setactualenterprise(data: any) {
    try {
      localStorage.setItem('actualEnterprise', OrbitEncoder.encode(data));
    } catch (error) {
      this.presentToast(
        "Impossible de sauvegarder les informations de l'entreprise. Error:" +
          error,
        'warning'
      );
    }
  }

  setactualuser(data: any) {
    try {
      localStorage.setItem('actualUser', OrbitEncoder.encode(data));
    } catch (error) {
      this.presentToast(
        "Impossible de sauvegarder les informations de l'utilisateur. Error:" +
          error,
        'warning'
      );
    }
  }

  setpermission(data: any) {
    localStorage.setItem('permission', data);
    // try {
    //   localStorage.setItem(this.setbytesToBase64('permission'),OrbitEncoder.encode(data));
    // } catch (error) {
    //   this.presentToast("Impossible de sauvegarder les permissions de l'utilisateur. Error:"+error,"warning");
    // }
  }

  // getpermission(){
  //   let permissions:any[]=[];
  //   const records = localStorage.getItem('permission');
  //   if (typeof records !== 'undefined' && records !== null) {
  //     this.setpermission(JSON.parse(records));
  //     localStorage.removeItem('permission')
  //   }

  //   const news = localStorage.getItem(this.setbytesToBase64('permission'));
  //   if (typeof news !=='undefined' && news !==null) {
  //     permissions = OrbitEncoder.decode(news);
  //   }

  //   return permissions;
  // }

  getpermission() {
    let permissions: any[] = [];
    const records = localStorage.getItem('permission');
    if (typeof records !== 'undefined' && records !== null) {
      permissions = JSON.parse(records);
    }

    // const news = localStorage.getItem(this.setbytesToBase64('permission'));
    // if (typeof news !=='undefined' && news !==null) {
    //   permissions = OrbitEncoder.decode(news);
    // }
    return permissions;
  }

  permissionFilter(parametre: string, action: string) {
    const records = localStorage.getItem('permission');
    if (typeof records !== 'undefined' && records !== null) {
      let permissionList: any = JSON.parse(records);
      let permission = permissionList.find((pe: any) => pe.name === parametre);
      if (permission) {
        const actionElement: any = permission.action.find(
          (ac: any) => ac.action === action
        );
        if (actionElement) {
          return actionElement.value;
        } else {
          return null;
        }
      }
      return false;
    } else {
      return false;
    }
  }

  actionVerificationByPermission(
    actionList: any,
    permission: any,
    action: any
  ) {
    if (permission) {
      actionList.push(action);
    }
    return actionList;
  }
}
