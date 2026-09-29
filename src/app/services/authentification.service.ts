import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable,from } from 'rxjs';
import { AppservicesService } from './appservices.service';
import {map,tap,switchMap, startWith} from 'rxjs/operators';
import { Router } from '@angular/router';
const TOKEN_KEY='TOKEN_KEY';

@Injectable({
  providedIn: 'root'
})
export class AuthentificationService {
isAuthentificated : BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
token='';

constructor(public appserv: AppservicesService,private route : Router) { this.loadToken();}

  async loadToken(){
    const token = await localStorage.getItem('TOKEN_KEY');
    if(token && token!=null ){
      this.token=token;
      this.isAuthentificated.next(true);
    }else{
      this.isAuthentificated.next(false);
    }
  }

  login(credentials:any):Observable<any>{
      return this.appserv.http.post(this.appserv.laravelApi +'/users/login',credentials,{withCredentials:true});
  }

  async logout(): Promise<void>{;
    localStorage.removeItem('actualUser');
    localStorage.removeItem('TOKEN_KEY');
    this.route.navigateByUrl('/login',{replaceUrl:true});
  }

  getingEseInfos(userid:any):Observable<any>{
    return this.appserv.http.get<any>(this.appserv.apiUrl + '/enterprises/getinfos/'+userid);
  }
}
