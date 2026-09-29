import { Injectable } from '@angular/core';
import { AppservicesService } from './appservices.service';
import { Users } from '../interfaces/users';
import { Observable } from 'rxjs';
import { OrbitEncoder } from 'orbit-encoder/lib/OrbitEncoder';

@Injectable({
  providedIn: 'root'
})
export class UsersService {

  constructor(private appserv: AppservicesService) { }

  agentslookup(data:any):Observable<any>{
    return this.appserv.http.post<any>(this.appserv.apiUrl + '/users/search',data);
  }
  new(data: any):Observable<any>{
    return this.appserv.http.post<any>(this.appserv.apiUrl +'/users',data);
  }
  delete(user:any):Observable<any>{
    return this.appserv.http.delete<any>(this.appserv.apiUrl+'/users/delete/'+user.id);
  }
  getlistusers(enterpriseid: any): Observable<Users[]>{
    return this.appserv.http.get<Users[]>(this.appserv.apiUrl + '/users/enterprise/'+enterpriseid);
  } 
  
  getRoleAndPermissions(roleId: any): Observable<any>{
    return this.appserv.http.get<any>(this.appserv.apiUrl + '/role/specificroleuser/'+roleId);
  }

  edithagentapi(data:any):Observable<any>{
    return this.appserv.http.patch<any>(this.appserv.apiUrl + '/users/update/'+data.id,data);
  } 
  
  edithagentstatus(data:any):Observable<Users>{
    return this.appserv.http.post<Users>(this.appserv.apiUrl + '/users/updatestatus',data);
  } 
  
  setAsSuperAdmin(data:any):Observable<Users>{
    return this.appserv.http.post<Users>(this.appserv.apiUrl + '/users/makeassuperadmin',data);
  } 
  
  edithagentpassword(data:any):Observable<Users>{
    return this.appserv.http.post<Users>(this.appserv.apiUrl + '/users/updatepassword',data);
  }

  dashboard(data:any):Observable<any>{
    return this.appserv.http.post<any>(this.appserv.apiUrl + '/users/dashboard/'+data.user_id,data);
  }

  deleteAgentTopos(data:any):Observable<any>{
    return this.appserv.http.post<any>(this.appserv.apiUrl + '/pointofsales/user/delete',data);
  }

  /**
   * 
   * Offline methods
   */
  saveoffline(data:any){
    let list=this.getofflinelist();
      //save to local storage
    list.push(data);
    this.setOfflineData(list);
    
  }

  setOfflineData(data: any){
    try {
      localStorage.setItem('users',OrbitEncoder.encode(data)); 
      localStorage.removeItem('users'); 
    } catch (error) {
      this.appserv.presentToast("Impossible d'enregistrer les users en offline","warning");
    }
  }

  getofflinelist(){
    let list :any[]=[];
    const records = localStorage.getItem('users');
    if (typeof records !=='undefined' && records !== null) {
      list=OrbitEncoder.decode(records);
      let olds = localStorage.getItem('users');
        if (typeof olds !=='undefined' && records !== null){
            list=list.concat(JSON.parse(olds));
        }
     }
     return list;
  }
}
