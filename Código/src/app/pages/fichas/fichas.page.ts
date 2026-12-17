import { Component, OnInit, ViewChild} from '@angular/core';
import { IonPopover } from '@ionic/angular';
import { Treino } from 'src/app/model/treino';
import { Ficha } from 'src/app/model/ficha';
import { TreinoService } from 'src/app/services/treino.service';
import { FichaService } from 'src/app/services/ficha.service';
import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Usuario } from 'src/app/model/usuario';
import { ThemeService } from 'src/app/services/theme.service';

@Component({
  selector: 'app-fichas',
  templateUrl: './fichas.page.html',
  styleUrls: ['./fichas.page.scss'],
})
export class FichasPage implements OnInit {
  
  fichas: Ficha[];
  usuario: Usuario;
  

  constructor(private activatedRoute: ActivatedRoute, private formBuilder: FormBuilder, private fichaService: FichaService, private treinoService: TreinoService, private toastController: ToastController, private alertController: AlertController, private router : Router, public themeService: ThemeService) { 
    this.fichas = [];
    this.usuario = JSON.parse(localStorage.getItem('usuarioAutenticado') || '{}');
  }

  async reload(event?: any){
    await this.carregarLista();
    event?.target?.complete?.();
  }
  
  ngOnInit() {
  }

  async ionViewWillEnter() {
    this.carregarLista();
  }
  

  formatDate(dateString: string): string {
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
  }

  async carregarLista() {
    // Carregar treinos
   

    // Carregar fichas
    
    console.log('esse '+this.usuario.IDUsuario);
    await this.fichaService.listarPorUsuario(this.usuario.IDUsuario).then((json) => {
      this.fichas = <Ficha[]>(json);
    });
  }

  getNomeFicha(idFicha: number): string {
    const ficha = this.fichas.find(f => f.IDFicha === idFicha);
    return ficha ? ficha.Nome : 'Ficha não encontrada';
  }

  async desativar(ficha: Ficha){
    const alert = await this.alertController.create({
      header: 'Confirma a exclusão?',
      message: ficha.Nome,
      buttons: [
        {
          text: 'Cancelar',
          cssClass: 'danger',
        }, {
          text: 'Confirmar',
          cssClass: 'success',

          handler: () => {
            this.fichaService.desativar(ficha.IDFicha)
              .then(() => {
                this.carregarLista();
                this.exibirMensagem('Treino excluído com sucesso!!!');
              }).catch(() => {
                this.exibirMensagem('Erro ao excluir o treino.');
              });
          }
        }
      ]
    });
    await alert.present();
  }

  async exibirMensagem(texto: string) {
    const toast = await this.toastController.create({
      message: texto,
      duration: 1500
    });
    toast.present();
  }
  @ViewChild('popover') popover!: IonPopover;

  // Method to open popover
  openPopover(ev: Event) {
    this.popover.event = ev;
    this.popover.present();
  }

 

}
