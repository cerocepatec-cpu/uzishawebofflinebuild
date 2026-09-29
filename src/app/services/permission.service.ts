import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppservicesService } from './appservices.service';
import { Role } from '../interfaces/role';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  actualrole: any={}

  constructor(public appserv : AppservicesService) { }

  delete(role:any):Observable<any>{
    return this.appserv.http.delete<any>(this.appserv.apiUrl +'/role/delete/'+role.id);
  }

  new(data: any): Observable<any>{
    return this.appserv.http.post<any>(this.appserv.apiUrl +'/role',data);
  }
  
  OwnerNewRule(data: any): Observable<any>{
    return this.appserv.http.post<any>(this.appserv.apiUrl +'/role/owner',data);
  }

  edit(data: any): Observable<any>{
    return this.appserv.http.put<any>(this.appserv.apiUrl +'/role/'+data.id,data);
  }

  getall(enterprise_id: any): Observable<any[]>{
    return this.appserv.http.get<any[]>(this.appserv.apiUrl +'/role/enterprise/'+enterprise_id);
  }

  rolePermissions(role:Role):Observable<any>{
    return this.appserv.http.get<any>(this.appserv.apiUrl +'/role/permissions/'+role.id);
  }


}
