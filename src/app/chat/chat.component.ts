import { Component, OnInit,ViewChild } from '@angular/core';
import { AppservicesService } from '../services/appservices.service';
import { IonInput } from '@ionic/angular';
import { IonicEmojiService } from 'ionic-emoji';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss'],
})
export class ChatComponent implements OnInit {
@ViewChild('defaultinput') defaultinput!:IonInput;
chatText:any;
  constructor(public appserv: AppservicesService,public ionicEmojiServ:IonicEmojiService) { }

  ngOnInit() {}
  
  ionViewDidEnter() {
    this.defaultinput.setFocus();
  }

  haveEmoji(){
    this.ionicEmojiServ.presentModal().subscribe((emoji)=>{
      if (emoji) {
        this.chatText=this.chatText+emoji.symbol;
        this.defaultinput.setFocus();
        console.log(emoji.symbol);
        console.log(emoji);
      }
    });
  }

}
