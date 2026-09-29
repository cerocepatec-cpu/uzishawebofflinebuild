import { Component, OnInit,Input} from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Users } from 'src/app/interfaces/users';
import { AppservicesService } from 'src/app/services/appservices.service';
import { UsersService } from 'src/app/services/users.service';

@Component({
  selector: 'app-changepermissions',
  templateUrl: './changepermissions.component.html',
  styleUrls: ['./changepermissions.component.scss'],
})
export class ChangepermissionsComponent implements OnInit {

  @Input() usersent: Users={};
  search:any;
  showprogress=false;

  constructor(public appserv:AppservicesService, private formbuild: FormBuilder, private agentserv:UsersService) { }

  ngOnInit() {
  }
}
