import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, IonPopover, NavController, ToastController } from '@ionic/angular';
import { Geolocation } from '@capacitor/geolocation';
import * as L from 'leaflet';
import { Subscription } from 'rxjs';

import { Corrida } from 'src/app/model/corrida';
import { Coordenadas } from 'src/app/model/coordenadas';
import { CorridaService } from 'src/app/services/corrida.service';
import { CoordenadasService } from 'src/app/services/coordenadas.service';
import { DadosService } from 'src/app/services/dados.service';
import { UsuarioService } from 'src/app/services/usuario.service';
import { ThemeService } from 'src/app/services/theme.service';

@Component({
  selector: 'app-corrida-start',
  templateUrl: './corrida-start.page.html',
  styleUrls: ['./corrida-start.page.scss'],
})
export class CorridaStartPage implements OnInit, OnDestroy {
  @ViewChild('popover') popover!: IonPopover;

  formGroup: FormGroup;
  corrida: Corrida = new Corrida();
  usuario: any = {};

  coordenadas: Coordenadas[] = [];
  isEditMode = false;
  isTracking = false;
  isFinished = false;
  isSaving = false;

  id = 0;
  botao = 'Iniciar Corrida';
  paceDisplay = '--:--';
  calorias = 0;
  gpsAccuracy: number | null = null;
  gpsStatus = 'Aguardando início';

  private userWeightKg = 70;
  private watchId: string | null = null;
  private timerId: any = null;
  private startTimestamp = 0;
  private elapsedSeconds = 0;
  private lastPointTimestamp = 0;

  private map: L.Map | null = null;
  private tileLayer: L.TileLayer | null = null;
  private routeLine: L.Polyline | null = null;
  private startMarker: L.CircleMarker | null = null;
  private currentMarker: L.CircleMarker | null = null;
  private themeSub?: Subscription;

  constructor(
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController,
    private formBuilder: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private usuarioService: UsuarioService,
    private navController: NavController,
    private corridaService: CorridaService,
    private coordenadasService: CoordenadasService,
    private dadosService: DadosService,
    public themeService: ThemeService
  ) {
    try {
      this.usuario = JSON.parse(localStorage.getItem('usuarioAutenticado') || '{}');
    } catch {
      this.usuario = {};
    }

    this.formGroup = this.formBuilder.group({
      Descricao: ['', Validators.required],
      Distancia: ['0.000'],
      Tempo: ['00:00:00'],
    });
  }

  ngOnInit(): void {
    this.themeSub = this.themeService.isDark$.subscribe(() => {
      this.updateMapTheme();
    });
  }

  ionViewWillEnter(): void {
    this.resetState();
    this.loadUserWeight();
    this.id = Number(this.activatedRoute.snapshot.params['id']) || 0;

    setTimeout(() => this.initMap(), 80);

    if (this.id > 0) {
      this.isEditMode = true;
      this.botao = 'Voltar';
      this.loadSavedRun(this.id);
    } else {
      this.isEditMode = false;
      this.botao = 'Iniciar Corrida';
      this.centerOnCurrentLocation();
    }
  }

  ionViewWillLeave(): void {
    this.pararRastreamento();
  }

  ngOnDestroy(): void {
    this.pararRastreamento();
    this.themeSub?.unsubscribe();
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  private resetState(): void {
    this.pararRastreamento();
    this.coordenadas = [];
    this.isTracking = false;
    this.isFinished = false;
    this.isSaving = false;
    this.elapsedSeconds = 0;
    this.calorias = 0;
    this.paceDisplay = '--:--';
    this.gpsAccuracy = null;
    this.gpsStatus = 'Aguardando início';
    this.formGroup.reset({ Descricao: '', Distancia: '0.000', Tempo: '00:00:00' });
  }

  private async loadUserWeight(): Promise<void> {
    if (!this.usuario?.IDUsuario) return;
    try {
      const dados = await this.dadosService.listar(this.usuario.IDUsuario);
      if (dados.length > 0 && Number(dados[dados.length - 1].Peso) > 0) {
        this.userWeightKg = Number(dados[dados.length - 1].Peso);
      }
    } catch {
      // Fallback mantém 70kg
    }
  }

  private async loadSavedRun(id: number): Promise<void> {
    try {
      const [corrida, coords] = await Promise.all([
        this.corridaService.buscarPorId(id),
        this.coordenadasService.listar(id),
      ]);
      this.corrida = corrida;
      this.coordenadas = coords;
      this.calorias = corrida.Calorias || 0;

      const dist = Number(corrida.Distancia) || this.calcularDistanciaTotal(coords);
      this.formGroup.patchValue({
        Descricao: corrida.Descricao,
        Distancia: dist.toFixed(3),
        Tempo: String(corrida.Tempo || '00:00:00'),
      });
      this.updatePace(dist, this.parseTimeToSeconds(String(corrida.Tempo || '00:00:00')));
      this.gpsStatus = `${coords.length} pontos registrados`;

      setTimeout(() => this.drawSavedRoute(coords), 150);
    } catch (error) {
      console.error('Erro ao carregar corrida:', error);
    }
  }

  private initMap(): void {
    if (this.map) {
      this.map.invalidateSize();
      return;
    }
    const container = document.getElementById('corridaMap');
    if (!container) return;

    this.map = L.map(container, {
      center: [-19.9167, -43.9345],
      zoom: 15,
      zoomControl: false,
      attributionControl: false,
    });

    this.updateMapTheme();

    const color = this.themeService.isDark ? '#22c55e' : '#16a34a';
    this.routeLine = L.polyline([], { color, weight: 5, opacity: 0.92 }).addTo(this.map);
  }

  private updateMapTheme(): void {
    if (!this.map) return;
    if (this.tileLayer) {
      this.map.removeLayer(this.tileLayer);
    }

    const url = this.themeService.isDark
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

    this.tileLayer = L.tileLayer(url, { maxZoom: 19 }).addTo(this.map);
    if (this.routeLine) {
      this.routeLine.setStyle({ color: this.themeService.isDark ? '#22c55e' : '#16a34a' });
    }
  }

  async centerOnCurrentLocation(): Promise<void> {
    try {
      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 8000,
      });
      this.gpsAccuracy = Math.round(pos.coords.accuracy);
      if (this.map) {
        this.map.setView([pos.coords.latitude, pos.coords.longitude], 17);
        this.updateCurrentMarker(pos.coords.latitude, pos.coords.longitude);
      }
      this.gpsStatus = `GPS pronto (±${this.gpsAccuracy}m)`;
    } catch {
      this.gpsStatus = 'Ative o GPS / HTTPS para rastrear';
    }
  }

  private updateCurrentMarker(lat: number, lng: number): void {
    if (!this.map) return;
    const color = this.themeService.isDark ? '#22c55e' : '#16a34a';
    if (!this.currentMarker) {
      this.currentMarker = L.circleMarker([lat, lng], {
        radius: 8,
        color: '#ffffff',
        weight: 2.5,
        fillColor: color,
        fillOpacity: 1,
      }).addTo(this.map);
    } else {
      this.currentMarker.setLatLng([lat, lng]);
    }
  }

  private drawSavedRoute(coords: Coordenadas[]): void {
    if (!this.map || !this.routeLine || coords.length === 0) return;
    const latLngs: L.LatLngExpression[] = coords.map((c) => [c.Latitude, c.Longitude]);
    this.routeLine.setLatLngs(latLngs);

    const start = coords[0];
    const end = coords[coords.length - 1];
    this.startMarker = L.circleMarker([start.Latitude, start.Longitude], {
      radius: 7,
      color: '#ffffff',
      weight: 2,
      fillColor: '#16a34a',
      fillOpacity: 1,
    }).addTo(this.map);

    this.updateCurrentMarker(end.Latitude, end.Longitude);
    this.map.fitBounds(this.routeLine.getBounds(), { padding: [28, 28] });
  }

  iniciar(): void {
    if (!this.isTracking && !this.isFinished) {
      this.isTracking = true;
      this.botao = 'Finalizar Corrida';
      this.gpsStatus = 'Rastreando GPS...';
      this.iniciarRastreamento();
    } else if (this.isTracking) {
      this.isTracking = false;
      this.isFinished = true;
      this.botao = 'Salvar Corrida';
      this.pararRastreamento();
      this.gpsStatus = `Percurso finalizado (${this.coordenadas.length} pontos)`;
      if (this.map && this.routeLine && this.coordenadas.length > 1) {
        this.map.fitBounds(this.routeLine.getBounds(), { padding: [28, 28] });
      }
    } else if (this.isFinished) {
      this.salvar();
    }
  }

  async iniciarRastreamento(): Promise<void> {
    this.startTimestamp = Date.now();
    this.lastPointTimestamp = Date.now();

    this.timerId = setInterval(() => {
      this.elapsedSeconds = Math.floor((Date.now() - this.startTimestamp) / 1000);
      this.formGroup.get('Tempo')?.setValue(this.formatSeconds(this.elapsedSeconds));
      const dist = Number(this.formGroup.get('Distancia')?.value || 0);
      this.updatePace(dist, this.elapsedSeconds);
    }, 1000);

    try {
      this.watchId = await Geolocation.watchPosition(
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
        (position, err) => {
          if (err || !position) {
            this.gpsStatus = 'Sinal de GPS fraco...';
            return;
          }

          const { latitude, longitude, accuracy } = position.coords;
          this.gpsAccuracy = Math.round(accuracy);

          // Descarta leituras com baixa precisão (exceto o primeiro ponto)
          if (accuracy > 30 && this.coordenadas.length > 0) {
            this.gpsStatus = `Aguardando precisão (±${this.gpsAccuracy}m)`;
            return;
          }

          const now = Date.now();
          if (this.coordenadas.length > 0) {
            const prev = this.coordenadas[this.coordenadas.length - 1];
            const segmentKm = this.calcularDistancia(prev.Latitude, prev.Longitude, latitude, longitude);
            const dtSec = Math.max(1, (now - this.lastPointTimestamp) / 1000);
            const speedMs = (segmentKm * 1000) / dtSec;

            // Ignora ruído < 3m ou saltos irreais > 12 m/s (~43 km/h)
            if (segmentKm < 0.003 || speedMs > 12) {
              return;
            }
          }

          this.lastPointTimestamp = now;
          const ordem = this.coordenadas.length + 1;
          const ponto = new Coordenadas(this.id, latitude, longitude, ordem);
          this.coordenadas.push(ponto);

          const distTotal = this.calcularDistanciaTotal(this.coordenadas);
          this.formGroup.get('Distancia')?.setValue(distTotal.toFixed(3));
          this.calorias = Math.round(distTotal * this.userWeightKg * 1.036);
          this.updatePace(distTotal, this.elapsedSeconds);
          this.gpsStatus = `GPS ativo (±${this.gpsAccuracy}m)`;

          if (this.map && this.routeLine) {
            this.routeLine.addLatLng([latitude, longitude]);
            if (ordem === 1) {
              this.startMarker = L.circleMarker([latitude, longitude], {
                radius: 7,
                color: '#ffffff',
                weight: 2,
                fillColor: '#16a34a',
                fillOpacity: 1,
              }).addTo(this.map);
            }
            this.updateCurrentMarker(latitude, longitude);
            this.map.panTo([latitude, longitude], { animate: true });
          }
        }
      );
    } catch (error) {
      console.error('Erro no watchPosition:', error);
      this.gpsStatus = 'Permissão de localização negada';
    }
  }

  pararRastreamento(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.watchId !== null) {
      Geolocation.clearWatch({ id: this.watchId }).catch(() => {});
      this.watchId = null;
    }
  }

  private formatSeconds(totalSeconds: number): string {
    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  private parseTimeToSeconds(timeStr: string): number {
    const parts = timeStr.split(':').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return 0;
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }

  private updatePace(distKm: number, seconds: number): void {
    if (distKm < 0.01 || seconds <= 0) {
      this.paceDisplay = '--:--';
      return;
    }
    const paceMinPerKm = seconds / 60 / distKm;
    const min = Math.floor(paceMinPerKm);
    const sec = Math.round((paceMinPerKm - min) * 60);
    this.paceDisplay = `${String(min).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  }

  calcularDistancia(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const rad = (g: number) => g * (Math.PI / 180);
    const dLat = rad(lat2 - lat1);
    const dLon = rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  calcularDistanciaTotal(coords: Coordenadas[]): number {
    let total = 0;
    for (let i = 1; i < coords.length; i++) {
      total += this.calcularDistancia(
        coords[i - 1].Latitude,
        coords[i - 1].Longitude,
        coords[i].Latitude,
        coords[i].Longitude
      );
    }
    return Number(total.toFixed(3));
  }

  voltar(): void {
    this.navController.navigateBack('/tabs/corrida');
  }

  async salvar(): Promise<void> {
    if (this.formGroup.invalid || this.isSaving) return;

    const payload = new Corrida();
    payload.IDCorrida = this.id;
    payload.Descricao = this.formGroup.value.Descricao;
    payload.Distancia = Number(this.formGroup.value.Distancia || 0);
    payload.Tempo = this.formGroup.value.Tempo || '00:00:00';
    payload.Calorias = this.calorias;
    payload.DataRealizada = new Date();
    payload.IDUsuario = this.usuario.IDUsuario;

    const alert = await this.alertController.create({
      header: 'Salvar corrida?',
      message: `${payload.Descricao} • ${payload.Distancia.toFixed(2)} km em ${payload.Tempo}`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Confirmar',
          handler: async () => {
            this.isSaving = true;
            try {
              const saved = await this.corridaService.salvar(payload);
              if (this.coordenadas.length > 0) {
                await this.coordenadasService.salvarEmLote(saved.IDCorrida, this.coordenadas);
              }
              await this.exibirMensagem('Corrida salva com sucesso!');
              this.router.navigate(['/tabs/corrida']);
            } catch (error) {
              console.error('Erro ao salvar corrida:', error);
              await this.exibirMensagem('Erro ao salvar corrida.');
            } finally {
              this.isSaving = false;
            }
          },
        },
      ],
    });
    await alert.present();
  }

  openPopover(ev: Event): void {
    this.popover.event = ev;
    this.popover.present();
  }

  editarUsuario(): void {
    this.popover.dismiss();
    this.navController.navigateForward(`/cadastro/${this.usuario.IDUsuario}`);
  }

  sair(): void {
    this.usuarioService.encerrarAutenticacao();
    this.popover.dismiss();
    this.navController.navigateBack('/login');
  }

  async exibirMensagem(texto: string): Promise<void> {
    const toast = await this.toastController.create({
      message: texto,
      duration: 2000,
      position: 'bottom',
    });
    await toast.present();
  }
}
