import { Component, OnInit } from '@angular/core';
import { AppservicesService } from '../services/appservices.service';

@Component({
  selector: 'app-footerdata',
  templateUrl: './footerdata.component.html',
  styleUrls: ['./footerdata.component.scss'],
})
export class FooterdataComponent implements OnInit {

  constructor(public appserv:AppservicesService) { }

  ngOnInit() {}

}
