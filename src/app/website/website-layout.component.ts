
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MaterialModule } from '../material.module';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-website-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, MaterialModule],
  templateUrl: './website-layout.component.html',
  styleUrls: ['./website-layout.component.css']
})
export class WebsiteLayoutComponent {
  // Döviz, altın, borsa property'leri (BAŞLANGIÇ DEĞERLERİ)
  exchangeRates = {
    USD: '42.50',
    EUR: '49.13',
    Gold: '5.680 TL',
    BIST: '10.906'
  };

  currentYear = new Date().getFullYear();
  mobileMenuOpen = false;

  // Güncel saat için property
  currentTime: string = '';
    currentDate: string = '';

  navigationItems = [
    { path: '/website/home', label: 'Ana Sayfa', icon: 'home' },
    { path: '/website/news', label: 'Haberler', icon: 'article' },
    { path: '/website/about', label: 'Hakkımızda', icon: 'info' }
  ];

  socialLinks = [
    { url: '#', icon: 'facebook', label: 'Facebook' },
    { url: '#', icon: 'twitter', label: 'Twitter' },
    { url: '#', icon: 'instagram', label: 'Instagram' },
    { url: '#', icon: 'linkedin', label: 'LinkedIn' }
  ];

  constructor(private router: Router, private authService:AuthService) {
    this.updateCurrentTime();
    setInterval(() => this.updateCurrentTime(), 1000);
      this.updateCurrentDate();
      setInterval(() => this.updateCurrentDate(), 60000);
 // this.updateExchangeRates();
 // setInterval(() => this.updateExchangeRates(), 60000);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen = false;
  }

  logout() {
    this.authService.logout();
  }
//Bu, HTML'in authService içindeki o fonksiyona ulaşmasını sağlayacak.
// authService.tste 125. satırda yazılı olan koda
  get isAuthenticated(): boolean {
    return this.authService.isLoggedIn();
  }

  // Saat bilgisini güncelleyen fonksiyon
  updateCurrentTime(): void {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
  
    // Tarih bilgisini güncelleyen fonksiyon
    updateCurrentDate(): void {
      const now = new Date();
      this.currentDate = now.toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
    }
} 