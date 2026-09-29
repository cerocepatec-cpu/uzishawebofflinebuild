import { Component, OnInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import lottie, { AnimationItem } from 'lottie-web';

@Component({
  selector: 'app-intro',
  templateUrl: './intro.page.html',
  styleUrls: ['./intro.page.scss'],
})
export class IntroPage implements OnInit {
  @Input() isModal: boolean = false;
  isDarkMode = false;
  private lottieAnim?: AnimationItem;
  constructor(private route: Router) {}

  ngOnInit() {
    this.detectTheme();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.loadLottie();
    }, 100);
  }

  ngOnDestroy(): void {
    if (this.lottieAnim) {
      this.lottieAnim.destroy();
    }
  }

  parallaxTransform = 'translate3d(0,0,0)';
  parallaxTransformSmall = 'translate3d(0,0,0)';

  loadLottie(): void {
    const container = document.getElementById('lottieAnimation');

    if (!container) {
      console.warn('Container Lottie introuvable');
      return;
    }

    container.innerHTML = '';
    const isMobile = window.innerWidth <= 620;

    this.lottieAnim = lottie.loadAnimation({
      container,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      path: './assets/lotties/business-dashboard.json',
      rendererSettings: {
        preserveAspectRatio: 'xMidYMid meet', // ✅ AFFICHAGE COMPLET
      },
    });
  }

  stats = [
    {
      label: 'Ventes aujourd’hui',
      value: '+128',
      badge: '+12%',
      badgeType: 'badge-up',
      icon: 'cart-outline',
      colorClass: 'orange-gradient',
    },
    {
      label: 'Clients actifs',
      value: '2.4K',
      badge: 'Live',
      badgeType: 'badge-info',
      icon: 'people-outline',
      colorClass: 'blue-gradient',
    },
    {
      label: 'Stock suivi',
      value: '8.7K',
      badge: 'Auto',
      badgeType: 'badge-hot',
      icon: 'layers-outline',
      colorClass: 'gold-gradient',
    },
    {
      label: 'Dépenses suivies',
      value: '96%',
      badge: 'Smart',
      badgeType: 'badge-up',
      icon: 'wallet-outline',
      colorClass: 'green-gradient',
    },
  ];

  features = [
    {
      title: 'Facturation rapide',
      description:
        'Créez vos factures, tickets et reçus en quelques secondes avec impression POS.',
      badge: 'POS',
      icon: 'receipt-outline',
      colorClass: 'orange-gradient',
    },
    {
      title: 'Stock intelligent',
      description:
        'Suivez vos articles, dépôts, mouvements, alertes et quantités disponibles.',
      badge: 'Stock',
      icon: 'cube-outline',
      colorClass: 'gold-gradient',
    },
    {
      title: 'Clients & fournisseurs',
      description:
        'Centralisez les informations clients, fournisseurs, dettes et historiques.',
      badge: 'CRM',
      icon: 'people-circle-outline',
      colorClass: 'blue-gradient',
    },
    {
      title: 'Dépenses maîtrisées',
      description:
        'Analysez vos charges, marges, bénéfices et sorties de caisse.',
      badge: 'Finance',
      icon: 'cash-outline',
      colorClass: 'green-gradient',
    },
    {
      title: 'Rapports premium',
      description:
        'Exportez vos rapports en PDF ou Excel avec une vision claire de votre activité.',
      badge: 'PDF/Excel',
      icon: 'bar-chart-outline',
      colorClass: 'purple-gradient',
    },
    {
      title: 'Offline & synchronisation',
      description:
        'Continuez à vendre sans connexion puis synchronisez automatiquement.',
      badge: 'Offline',
      icon: 'sync-outline',
      colorClass: 'red-gradient',
    },
  ];

  detectTheme(): void {
    const savedTheme = localStorage.getItem('cero-theme');

    if (savedTheme) {
      this.isDarkMode = savedTheme === 'dark';
      return;
    }

    this.isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  toggleTheme(): void {
    this.isDarkMode = !this.isDarkMode;
    localStorage.setItem('cero-theme', this.isDarkMode ? 'dark' : 'light');
  }

  onMouseMove(event: MouseEvent): void {
    const width = window.innerWidth;
    const height = window.innerHeight;

    const x = (event.clientX / width - 0.5) * 12;
    const y = (event.clientY / height - 0.5) * 12;

    this.parallaxTransform = `translate3d(${x}px, ${y}px, 0)`;
    this.parallaxTransformSmall = `translate3d(${x / 2}px, ${y / 2}px, 0)`;
  }

  start() {
    localStorage.setItem('INTRO_KEY', 'true');
    this.route.navigateByUrl('/login', { replaceUrl: true });
  }
}
