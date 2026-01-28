

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Haber {
  id: number;
  baslik: string;
  icerik: string;
  resimYolu: string;
  yayinTarihi: string;
  onaylandi: boolean;
  kategoriId?: number;
  okunmaSayisi: number;
  tiklanmaSayisi: number;
}

export interface PaginationInfo {
  totalItems: number;
  pageSize: number;
  pageNumber: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface PagedResult<T> {
  items: T[];
  pagination: PaginationInfo;
}

@Injectable({
  providedIn: 'root'
})
export class NewsService {
  private apiUrl = `${environment.apiUrl}/api`;

  constructor(private http: HttpClient) {}

  getNews(pageNumber: number = 1, pageSize: number = 10, kategoriId?: number, searchTerm?: string): Observable<PagedResult<Haber>> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token || ''}`
    });

    let params = `?page=${pageNumber}&pageSize=${pageSize}`;
    if (kategoriId && kategoriId !== 0) {
      params += `&kategoriId=${kategoriId}`;
    }

    // searchTerm varsa /search endpoint'ine git, yoksa /Haberler
    const endpoint = searchTerm && searchTerm.trim() !== '' 
      ? `/Haberler/search?term=${encodeURIComponent(searchTerm.trim())}&${params.slice(1)}`
      : `/Haberler${params}`;

    console.log(`Request URL: ${this.apiUrl}${endpoint}`);

    return this.http.get<any>(`${this.apiUrl}${endpoint}`, { headers }).pipe(
      map((response: any) => {
        const totalPages = Math.ceil(response.totalCount / pageSize);
        return {
          items: response.data,
          pagination: {
            pageNumber: pageNumber,
            pageSize: pageSize,
            totalItems: response.totalCount,
            totalPages: totalPages,
            hasPreviousPage: pageNumber > 1,
            hasNextPage: pageNumber < totalPages
          }
        } as PagedResult<Haber>;
      })
    );
  }

  searchNews(searchTerm: string, pageNumber: number = 1, pageSize: number = 10, kategoriId?: number): Observable<PagedResult<Haber>> {
    // searchNews sadece searchTerm ile çalışır
    return this.getNews(pageNumber, pageSize, kategoriId, searchTerm);
  }

  getAllNews(): Observable<Haber[]> {
    return this.http.get<Haber[]>(`${this.apiUrl}/Haberler/all`);
  }

//burayı ekledim tüm haberleri versin ; sadece 100 haberi değil diye
getNewsById(id: number): Observable<Haber> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token || ''}`
    });
    return this.http.get<Haber>(`${this.apiUrl}/Haberler/${id}`, { headers });
  }


  approveNews(id: number): Observable<Haber> {
    return this.http.put<Haber>(`${this.apiUrl}/Haberler/${id}/approve`, {});
  }

  fetchRssNews(rssUrl: string, kategoriId: number): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token || ''}`
    });

    return this.http.post(`${this.apiUrl}/Rss/CekVeKaydet?page=0&pagesize=100`, { feedUrl: rssUrl, kategoriId: kategoriId }, { headers });
  }

  getMostReadNews(): Observable<Haber[]> {
    return this.http.get<Haber[]>(`${this.apiUrl}/Haberler/most-read`);
  }

  getMostClickedNews(): Observable<Haber[]> {
    return this.http.get<Haber[]>(`${this.apiUrl}/Haberler/most-clicked`);
  }

  getTop5ReadNews(): Observable<Haber[]> {
    return this.http.get<Haber[]>(`${this.apiUrl}/Haberler/GetTop5ReadNews`);
  }

  incrementReadCount(id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/Haberler/okundu`, {});
  }

  incrementClickCount(id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/Haberler/tiklandi`, {});
  }

  static createSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }
}