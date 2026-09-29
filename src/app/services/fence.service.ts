import { Injectable } from '@angular/core';
import { AppservicesService } from './appservices.service';
import { Fences } from '../interfaces/fences';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FenceService {

  constructor(private appserv: AppservicesService) { }

  saveticketing(data: any):Observable<any>{
    return this.appserv.http.post<any>(this.appserv.apiUrl +'/fenceticketing',data);
  }
  show(fenceid: any):Observable<any[]>{
    return this.appserv.http.get<any[]>(this.appserv.apiUrl +'/fences/show/'+fenceid);
  }
  dataforfencing(data: any):Observable<any[]>{
    return this.appserv.http.post<any[]>(this.appserv.apiUrl +'/fences/dataforfencingbasedondate',data);
  }
  
  delete(fenceid: any):Observable<any>{
    return  this.appserv.http.delete<any>(this.appserv.apiUrl + '/fences/delete/'+fenceid);
  }

  getall(enterpriseid: any):Observable<Fences[]>{
    return this.appserv.http.get<Fences[]>(this.appserv.apiUrl+'/fences/enterprise/'+enterpriseid);
  }

  new(data:any):Observable<any>{
    return this.appserv.http.post<Fences>(this.appserv.apiUrl +'/fences',data);
  }
}
