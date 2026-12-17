import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { IonPopover, NavController, ToastController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { Chart } from 'chart.js/auto';

import { Dados } from 'src/app/model/dados';
import { DadosService } from 'src/app/services/dados.service';
import { ThemeService } from 'src/app/services/theme.service';

interface MetricOption {
  id: string;
  label: string;
  unit: string;
  icon: string;
}

@Component({
  selector: 'app-dados',
  templateUrl: './dados.page.html',
  styleUrls: ['./dados.page.scss'],
})
export class DadosPage implements OnInit, OnDestroy {
  @ViewChild('lineCanvas', { static: false }) lineCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('popover') popover!: IonPopover;

  lineChart: Chart | null = null;
  selectedDados: string = '1';
  usuario: any = {};
  dados: Dados[] = [];
  dadosFiltrados: Dados[] = [];

  dataInicial: string = '';
  dataFinal: string = '';
  activePreset: '7d' | '30d' | '90d' | 'all' | 'custom' = 'all';
  showCustomRange: boolean = false;
  datePickerTarget: 'start' | 'end' | null = null;
  tempDateValue: string = '';
  readonly todayIso: string = new Date().toISOString().split('T')[0];

  latestDisplay: string = '--';
  deltaDisplay: string = '';
  deltaPositive: boolean = true;
  pointsCount: number = 0;

  readonly metrics: MetricOption[] = [
    { id: '1', label: 'Peso', unit: 'kg', icon: 'scale-outline' },
    { id: '2', label: 'Altura', unit: 'm', icon: 'resize-outline' },
    { id: '4', label: 'Gordura', unit: '%', icon: 'body-outline' },
    { id: '5', label: 'Abdominal', unit: 'cm', icon: 'ellipse-outline' },
    { id: '3', label: 'Colesterol', unit: 'mg/dL', icon: 'water-outline' },
    { id: '7', label: 'Glicose', unit: 'mg/dL', icon: 'pulse-outline' },
    { id: '6', label: 'Pressão', unit: 'mmHg', icon: 'heart-outline' },
  ];

  private themeSub?: Subscription;

  constructor(
    private toastController: ToastController,
    private dadosService: DadosService,
    private navController: NavController,
    public themeService: ThemeService
  ) {
    this.loadUser();
  }

  private loadUser(): void {
    try {
      const stored = localStorage.getItem('usuarioAutenticado');
      if (stored) {
        this.usuario = JSON.parse(stored);
      } else {
        this.navController.navigateRoot('/login');
      }
    } catch {
      this.navController.navigateRoot('/login');
    }
  }

  get currentMetric(): MetricOption {
    return this.metrics.find((m) => m.id === this.selectedDados) || this.metrics[0];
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

  ngOnInit(): void {
    this.themeSub = this.themeService.isDark$.subscribe(() => {
      if (this.dados.length > 0) {
        setTimeout(() => this.createLineChart(), 0);
      }
    });
  }

  ionViewWillEnter(): void {
    this.loadUser();
    if (this.usuario?.IDUsuario) {
      this.carregarLista();
    }
  }

  ngOnDestroy(): void {
    this.themeSub?.unsubscribe();
    if (this.lineChart) {
      this.lineChart.destroy();
    }
  }

  openPopover(ev: Event): void {
    this.popover.event = ev;
    this.popover.present();
  }

  toggleTheme(): void {
    this.themeService.toggle();
  }

  async reload(event?: any): Promise<void> {
    await this.carregarLista();
    if (event?.target?.complete) {
      event.target.complete();
    } else {
      this.exibirMensagem('Dados atualizados');
    }
  }

  selectMetric(id: string): void {
    this.selectedDados = id;
    this.createLineChart();
  }

  async carregarLista(): Promise<void> {
    try {
      this.dados = await this.dadosService.listar(this.usuario.IDUsuario);
      this.dadosFiltrados = [];
      this.activePreset = 'all';
      this.dataInicial = '';
      this.dataFinal = '';
      setTimeout(() => this.createLineChart(), 0);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  }

  applyPreset(preset: '7d' | '30d' | '90d' | 'all'): void {
    this.activePreset = preset;
    this.showCustomRange = false;
    if (preset === 'all') {
      this.dadosFiltrados = [];
      this.dataInicial = '';
      this.dataFinal = '';
      this.createLineChart();
      return;
    }

    const daysMap = { '7d': 7, '30d': 30, '90d': 90 };
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysMap[preset]);
    const cutoffIso = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(
      cutoff.getDate()
    ).padStart(2, '0')}`;

    this.dadosFiltrados = this.dados.filter((d) => d.DataRegistro >= cutoffIso);
    this.createLineChart();
  }

  filtrarPorData(): void {
    if (!this.dataInicial || !this.dataFinal) {
      this.exibirMensagem('Selecione a data inicial e a data final.');
      return;
    }
    this.activePreset = 'custom';
    this.dadosFiltrados = this.dados.filter(
      (d) => d.DataRegistro >= this.dataInicial && d.DataRegistro <= this.dataFinal
    );
    if (this.dadosFiltrados.length === 0) {
      this.exibirMensagem('Nenhum registro encontrado neste período.');
    }
    this.createLineChart();
  }

  resetarLista(): void {
    this.applyPreset('all');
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

  private formatShortDate(iso: string): string {
    if (!iso) return '';
    const parts = iso.split('-');
    return parts.length === 3 ? `${parts[2]}/${parts[1]}` : iso;
  }

  createLineChart(): void {
    if (this.lineChart) {
      this.lineChart.destroy();
      this.lineChart = null;
    }

    const source = this.activePreset === 'all' ? this.dados : this.dadosFiltrados;
    let labels: string[] = [];
    let primaryPoints: number[] = [];
    let secondaryPoints: number[] = [];

    const extract = (getter: (d: Dados) => any) => {
      const valid = source.filter((d) => {
        const val = Number(getter(d));
        return !isNaN(val) && val > 0;
      });
      labels = valid.map((d) => this.formatShortDate(d.DataRegistro));
      primaryPoints = valid.map((d) => Number(getter(d)));
    };

    switch (this.selectedDados) {
      case '1':
        extract((d) => d.Peso);
        break;
      case '2':
        extract((d) => d.Altura);
        break;
      case '3':
        extract((d) => d.Colesterol);
        break;
      case '4':
        extract((d) => d.PercentualGordura);
        break;
      case '5':
        extract((d) => d.MedidaAbdominal);
        break;
      case '7':
        extract((d) => d.Glicose);
        break;
      case '6': {
        const valid = source.filter(
          (d) => Number(d.PressaoMax) > 0 && Number(d.PressaoMin) > 0
        );
        labels = valid.map((d) => this.formatShortDate(d.DataRegistro));
        primaryPoints = valid.map((d) => Number(d.PressaoMax));
        secondaryPoints = valid.map((d) => Number(d.PressaoMin));
        break;
      }
    }

    this.pointsCount = primaryPoints.length;
    if (primaryPoints.length === 0) {
      this.latestDisplay = '--';
      this.deltaDisplay = '';
      return;
    }

    if (this.selectedDados === '6') {
      const lastMax = primaryPoints[primaryPoints.length - 1];
      const lastMin = secondaryPoints[secondaryPoints.length - 1];
      this.latestDisplay = `${lastMax}/${lastMin}`;
      this.deltaDisplay = '';
    } else {
      const last = primaryPoints[primaryPoints.length - 1];
      this.latestDisplay = `${last}`;
      if (primaryPoints.length >= 2) {
        const diff = Number((last - primaryPoints[0]).toFixed(2));
        this.deltaPositive = diff >= 0;
        this.deltaDisplay = `${diff >= 0 ? '+' : ''}${diff} ${this.currentMetric.unit}`;
      } else {
        this.deltaDisplay = '';
      }
    }

    if (!this.lineCanvas?.nativeElement) return;
    const ctx = this.lineCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    const isDark = this.themeService.isDark;
    const primary = isDark ? '#22c55e' : '#16a34a';
    const secondary = isDark ? '#38bdf8' : '#0284c7';
    const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';
    const tickColor = isDark ? '#94a39b' : '#64748b';
    const tooltipBg = isDark ? '#19221d' : '#0f172a';

    const gradient = ctx.createLinearGradient(0, 0, 0, 210);
    gradient.addColorStop(0, isDark ? 'rgba(34, 197, 94, 0.34)' : 'rgba(22, 163, 74, 0.24)');
    gradient.addColorStop(1, 'rgba(22, 163, 74, 0.0)');

    const datasets: any[] = [
      {
        label: this.selectedDados === '6' ? 'Pressão Máxima' : `${this.currentMetric.label} (${this.currentMetric.unit})`,
        data: primaryPoints,
        fill: this.selectedDados !== '6',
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
    ];

    if (this.selectedDados === '6') {
      datasets.push({
        label: 'Pressão Mínima',
        data: secondaryPoints,
        fill: false,
        borderColor: secondary,
        borderWidth: 2.5,
        borderDash: [5, 4],
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: secondary,
        pointBorderColor: isDark ? '#131916' : '#ffffff',
        pointBorderWidth: 2,
      });
    }

    this.lineChart = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            display: this.selectedDados === '6',
            labels: { color: tickColor, usePointStyle: true, boxWidth: 8 },
          },
          tooltip: {
            backgroundColor: tooltipBg,
            titleColor: '#ffffff',
            bodyColor: '#e2e8f0',
            padding: 10,
            cornerRadius: 10,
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
