import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { IonPopover, NavController, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Chart } from 'chart.js/auto';

import { TreinoService } from 'src/app/services/treino.service';
import { CorridaService } from 'src/app/services/corrida.service';
import { DadosService } from 'src/app/services/dados.service';
import { ThemeService } from 'src/app/services/theme.service';
import { Dados } from 'src/app/model/dados';

interface WeekDayItem {
  shortLabel: string;
  label: string;
  dayNumber: string;
  displayDate: string;
  isoDate: string;
  isToday: boolean;
  isFuture: boolean;
  hasTreino: boolean;
  hasCorrida: boolean;
}

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
})
export class InicioPage implements OnInit, OnDestroy {
  @ViewChild('lineCanvas', { static: false }) lineCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('popover') popover!: IonPopover;

  lineChart: Chart | null = null;
  dados: Dados[] = [];
  usuario: any = {};

  imcs: number[] = [];
  imc: number = 0;
  datas: string[] = [];

  dataInicial: string = '';
  dataFinal: string = '';
  activePreset: '7d' | '30d' | '90d' | 'all' | 'custom' = 'all';
  showCustomRange: boolean = false;

  weekItems: WeekDayItem[] = [];
  selectedDayIndex: number = 0;
  treinosCount: number = 0;
  corridasCount: number = 0;
  todayIso: string = '';

  datePickerTarget: 'start' | 'end' | null = null;
  tempDateValue: string = '';

  private themeSub?: Subscription;
  private readonly weekLabels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  private readonly weekShortLabels = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  constructor(
    private router: Router,
    private toastController: ToastController,
    private corridaService: CorridaService,
    private treinoService: TreinoService,
    private navController: NavController,
    private dadosService: DadosService,
    public themeService: ThemeService
  ) {
    this.todayIso = this.formatDate(new Date());
    this.loadUser();
  }

  private loadUser(): void {
    try {
      const usuarioLocal = localStorage.getItem('usuarioAutenticado');
      if (usuarioLocal) {
        this.usuario = JSON.parse(usuarioLocal);
      } else {
        this.navController.navigateRoot('/login');
      }
    } catch {
      this.navController.navigateRoot('/login');
    }
  }

  ngOnInit(): void {
    this.themeSub = this.themeService.isDark$.subscribe(() => {
      if (this.imcs.length > 0) {
        setTimeout(() => this.createLineChart(), 0);
      }
    });
  }

  ionViewWillEnter(): void {
    this.loadUser();
    if (this.usuario?.IDUsuario) {
      this.refreshAll();
    }
  }

  ngOnDestroy(): void {
    this.themeSub?.unsubscribe();
    if (this.lineChart) {
      this.lineChart.destroy();
    }
  }

  get greeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  }

  get userInitials(): string {
    const name: string = this.usuario?.Nome || 'U';
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
  }

  get imcInfo(): { label: string; badgeClass: string; percent: number } {
    if (!this.imc || this.imc <= 0) {
      return { label: 'Sem dados', badgeClass: 'mm-badge-info', percent: 0 };
    }
    const clamped = Math.max(15, Math.min(35, this.imc));
    const percent = ((clamped - 15) / 20) * 100;

    if (this.imc < 18.5) return { label: 'Abaixo do peso', badgeClass: 'mm-badge-info', percent };
    if (this.imc < 25) return { label: 'Peso ideal', badgeClass: '', percent };
    if (this.imc < 30) return { label: 'Sobrepeso', badgeClass: 'mm-badge-warning', percent };
    return { label: 'Obesidade', badgeClass: 'mm-badge-danger', percent };
  }

  async refreshAll(): Promise<void> {
    await Promise.all([this.generateWeekData(), this.carregarLista()]);
  }

  async reload(event?: any): Promise<void> {
    await this.refreshAll();
    if (event?.target?.complete) {
      event.target.complete();
    } else {
      this.exibirMensagem('Dados atualizados');
    }
  }

  toggleTheme(): void {
    this.themeService.toggle();
  }

  async generateWeekData(): Promise<void> {
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - today.getDay());

    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const isoDate = this.formatDate(d);
      const dayNumber = d.getDate().toString().padStart(2, '0');
      const monthNumber = (d.getMonth() + 1).toString().padStart(2, '0');
      return {
        shortLabel: this.weekShortLabels[i],
        label: this.weekLabels[i],
        dayNumber,
        displayDate: `${dayNumber}/${monthNumber}`,
        isoDate,
        isToday: isoDate === this.todayIso,
        isFuture: isoDate > this.todayIso,
      };
    });

    const results = await Promise.all(
      days.map(async (day) => {
        if (day.isFuture) {
          return { ...day, hasTreino: false, hasCorrida: false };
        }
        const [treino, corrida] = await Promise.all([
          this.treinoService.buscarPorData(day.isoDate, this.usuario.IDUsuario).catch(() => null),
          this.corridaService.buscarPorData(day.isoDate, this.usuario.IDUsuario).catch(() => null),
        ]);
        return {
          ...day,
          hasTreino: Boolean(treino && (treino as any).IDTreino),
          hasCorrida: Boolean(corrida && (corrida as any).IDCorrida),
        };
      })
    );

    this.weekItems = results;
    const todayIdx = results.findIndex((r) => r.isToday);
    this.selectedDayIndex = todayIdx >= 0 ? todayIdx : 0;
    this.treinosCount = results.filter((r) => r.hasTreino).length;
    this.corridasCount = results.filter((r) => r.hasCorrida).length;
  }

  get selectedDay(): WeekDayItem | null {
    return this.weekItems[this.selectedDayIndex] || null;
  }

  selectDay(index: number): void {
    this.selectedDayIndex = index;
  }

  openDatePicker(target: 'start' | 'end'): void {
    this.datePickerTarget = target;
    const current = target === 'start' ? this.dataInicial : this.dataFinal;
    this.tempDateValue = current || this.todayIso;
  }

  closeDatePicker(): void {
    this.datePickerTarget = null;
  }

  onDateSelected(event: any): void {
    const raw: string = event?.detail?.value || '';
    const iso = raw.split('T')[0];
    if (this.datePickerTarget === 'start') {
      this.dataInicial = iso;
    } else if (this.datePickerTarget === 'end') {
      this.dataFinal = iso;
    }
    this.datePickerTarget = null;
  }

  formatDisplayDate(iso: string): string {
    if (!iso) return '';
    const parts = iso.split('-');
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : iso;
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  formatShortDate(iso: string): string {
    if (!iso) return '';
    const parts = iso.split('-');
    return parts.length === 3 ? `${parts[2]}/${parts[1]}` : iso;
  }

  openPopover(ev: Event): void {
    this.popover.event = ev;
    this.popover.present();
  }

  closePopover(): void {
    this.popover.dismiss();
  }

  editarUsuario(): void {
    this.closePopover();
    this.navController.navigateForward(`/cadastro/${this.usuario.IDUsuario}`);
  }

  sair(): void {
    localStorage.removeItem('usuarioAutenticado');
    sessionStorage.clear();
    this.closePopover();
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  async carregarLista(): Promise<void> {
    try {
      this.dados = await this.dadosService.listar(this.usuario.IDUsuario);
      this.activePreset = 'all';
      this.dataInicial = '';
      this.dataFinal = '';
      this.applyChartData(this.dados);
    } catch (error) {
      console.error('Erro ao carregar lista de dados:', error);
    }
  }

  applyPreset(preset: '7d' | '30d' | '90d' | 'all'): void {
    this.activePreset = preset;
    this.showCustomRange = false;
    if (preset === 'all') {
      this.dataInicial = '';
      this.dataFinal = '';
      this.applyChartData(this.dados);
      return;
    }

    const daysMap = { '7d': 7, '30d': 30, '90d': 90 };
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysMap[preset]);
    const cutoffIso = this.formatDate(cutoff);

    const filtered = this.dados.filter((d) => d.DataRegistro >= cutoffIso);
    this.applyChartData(filtered);
  }

  filtrarPorData(): void {
    if (!this.dataInicial || !this.dataFinal) {
      this.exibirMensagem('Selecione a data inicial e a data final.');
      return;
    }
    this.activePreset = 'custom';
    const filtered = this.dados.filter(
      (d) => d.DataRegistro >= this.dataInicial && d.DataRegistro <= this.dataFinal
    );
    if (filtered.length === 0) {
      this.exibirMensagem('Nenhum registro encontrado neste período.');
      return;
    }
    this.applyChartData(filtered);
  }

  private applyChartData(list: Dados[]): void {
    const valid = list.filter((d) => Number(d.Altura) > 0 && Number(d.Peso) > 0);
    this.datas = valid.map((d) => this.formatShortDate(d.DataRegistro));
    this.imcs = valid.map((d) => {
      const altura = Number(d.Altura);
      const peso = Number(d.Peso);
      return Number((peso / (altura * altura)).toFixed(2));
    });
    this.imc = this.imcs.length > 0 ? this.imcs[this.imcs.length - 1] : 0;

    setTimeout(() => this.createLineChart(), 0);
  }

  createLineChart(): void {
    if (this.lineChart) {
      this.lineChart.destroy();
      this.lineChart = null;
    }
    if (!this.lineCanvas?.nativeElement || !this.imcs.length) {
      return;
    }

    const ctx = this.lineCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    const isDark = this.themeService.isDark;
    const primary = isDark ? '#22c55e' : '#16a34a';
    const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';
    const tickColor = isDark ? '#94a39b' : '#64748b';
    const tooltipBg = isDark ? '#19221d' : '#0f172a';

    const gradient = ctx.createLinearGradient(0, 0, 0, 210);
    gradient.addColorStop(0, isDark ? 'rgba(34, 197, 94, 0.34)' : 'rgba(22, 163, 74, 0.24)');
    gradient.addColorStop(1, 'rgba(22, 163, 74, 0.0)');

    this.lineChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.datas,
        datasets: [
          {
            label: 'IMC (kg/m²)',
            data: this.imcs,
            fill: true,
            backgroundColor: gradient,
            borderColor: primary,
            borderWidth: 2.5,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: primary,
            pointBorderColor: isDark ? '#131916' : '#ffffff',
            pointBorderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: tooltipBg,
            titleColor: '#ffffff',
            bodyColor: '#e2e8f0',
            padding: 10,
            cornerRadius: 10,
            displayColors: false,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: tickColor, font: { size: 11, weight: 600 } },
          },
          y: {
            grace: '15%',
            grid: { color: gridColor },
            border: { display: false },
            ticks: { color: tickColor, font: { size: 11 } },
          },
        },
      },
    });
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
