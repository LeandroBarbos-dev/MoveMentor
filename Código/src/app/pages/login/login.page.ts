import { Component, OnInit } from '@angular/core';
import { Usuario } from 'src/app/model/usuario';
import { UsuarioService } from 'src/app/services/usuario.service';
import { ThemeService } from 'src/app/services/theme.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastController } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage implements OnInit {
  usuario: Usuario;
  formGroup: FormGroup;
  showPassword = false;
  isLoading = false;

  constructor(
    private router: Router,
    private formBuilder: FormBuilder,
    private usuarioService: UsuarioService,
    private toastController: ToastController,
    public themeService: ThemeService
  ) {
    this.usuario = new Usuario();
    this.formGroup = this.formBuilder.group({
      login: [this.usuario.Email, [Validators.required, Validators.email]],
      senha: [this.usuario.Senha, [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.usuarioService.encerrarAutenticacao();
  }

  toggleTheme(): void {
    this.themeService.toggle();
  }

  autenticar(): void {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const { login, senha } = this.formGroup.value;

    this.usuarioService
      .autenticar(login, senha)
      .then((json) => {
        this.usuario = json as Usuario;
        if (this.usuario && Number(this.usuario.IDUsuario) > 0) {
          this.usuarioService.registrarAutenticacao(this.usuario);
          this.router.navigate(['/tabs/inicio']);
        } else {
          this.exibirMensagem('Email ou senha inválidos.');
        }
      })
      .catch((erro) => {
        console.error('Erro na autenticação:', erro);
        this.exibirMensagem('Não foi possível conectar ao servidor.');
      })
      .finally(() => {
        this.isLoading = false;
      });
  }

  async exibirMensagem(texto: string): Promise<void> {
    const toast = await this.toastController.create({
      message: texto,
      duration: 2200,
      position: 'bottom',
    });
    await toast.present();
  }
}
