import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MaterialModule } from '../../material.module';
import { NewsService, Haber } from '../../services/news.service';
import { CategoryService } from '../../services/category.service';
import { CommentsComponent } from '../comments/comments.component';

@Component({
  selector: 'app-news-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, MaterialModule, CommentsComponent],
  templateUrl: './news-detail.component.html',
  styleUrls: ['./news-detail.component.css']
})
export class NewsDetailComponent implements OnInit {
  news: Haber | null = null;
  loading = true;
  error = false;
  relatedNews: Haber[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private newsService: NewsService,
    private categoryService: CategoryService
  ) {}

  
  logout(): void {
    this.router.navigate(['/login'])
  }


  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = +params['id'];
      if (id) {
        this.loadNewsDetail(id);
        this.loadRelatedNews(id);
      }
    });
  }

  loadNewsDetail(id: number): void {
    this.loading = true;
    this.error = false; // Hatayı sıfırla

    // ESKİ KODU SİLDİK, YERİNE BUNU YAZDIK:
    this.newsService.getNewsById(id).subscribe({
      next: (data) => {
        this.news = data; // Backend'den gelen tek haberi al
        this.updateReadCount(id);
        this.loading = false;
      },
      error: (error) => {
        console.error('Haber detayı yüklenemedi:', error);
        this.error = true; // Hata varsa ekranda göster
        this.loading = false;
      }
    });
  }

  loadRelatedNews(currentId: number): void {
    this.newsService.getNews(1, 4).subscribe({
      next: (result) => {
        this.relatedNews = result.items.filter(item => item.id !== currentId).slice(0, 3);
      },
      error: (error) => {
        console.error('Related news loading error:', error);
      }
    });
  }

  updateReadCount(id: number): void {
    // Okunma sayısını artır - backend endpoint'i olduğunda implement edilecek
    if (this.news) {
      this.news.okunmaSayisi += 1;
    }
  }

  goBack(): void {
    this.router.navigate(['/website/news']);
  }

  navigateToNews(news: Haber): void {
    const slug = NewsService.createSlug(news.baslik);
    this.router.navigate(['/website/news', news.id, slug]);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getCategoryName(categoryId?: number): string {
    return this.categoryService.getCategoryName(categoryId);
  }

  shareNews(): void {
    if (navigator.share && this.news) {
      navigator.share({
        title: this.news.baslik,
        text: this.news.icerik.substring(0, 100) + '...',
        url: window.location.href
      });
    } else if (this.news) {
      // Fallback: Copy to clipboard
      navigator.clipboard.writeText(window.location.href);
    }
  }
// --- BU FONKSİYONU CLASS'IN EN ALTINA YAPIŞTIR ---
  getNewsImage(news: any): string {
    if (news && news.resimYolu && news.resimYolu !== '' && news.resimYolu !== 'null') {
      return news.resimYolu;
    }
    if (!news || !news.id || !news.kategoriId) {
      return '/images/default.jpg';
    }
    // Modüler matematik ile sabit resim seçimi
    const index = news.id % 5; 
    return `/images/cat-${news.kategoriId}-${index}.jpg`;
  }

}
