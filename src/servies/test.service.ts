import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class TestService {
  private isBrowser = typeof window !== 'undefined';

  apiKey: string = 'f1aca93e54807386df3f6972a5c33b50';
  baseUrl: string = 'https://api.themoviedb.org/3';

  // IDs التصنيفات اللي هنشيلها: 99 (وثائقي)، 10749 (رومانسي)
  private excludedGenres = [99, 10749];

  /**
   * TMDB مش بيوفر فلتر دقيق لكل أنواع المحتوى غير المناسب في endpoints زي trending/search.
   * فبنضيف فلترة نصّية احترازية على العنوان/الوصف (عربي + إنجليزي) بجانب adult + genres.
   */
  private unsafeTextPattern =
    /\b(nude|nudity|sex|sexual|porn|porno|xxx|erotic|erotica|strip|stripper|brothel|escort|hooker|prostitut|orgy|bdsm|fetish|incest|rape)\b|(\+18|18\+|nsfw)|\b(softcore|hardcore)\b|(?:سكس|جنس|جنسي|إباحي|بورن|عري|عارية|نودز|خلاعة|إغراء|دعارة|اغتصاب)\b/i;

  constructor(private http: HttpClient) { }

  private isUnsafe(item: any): boolean {
    const text = `${item?.title ?? ''} ${item?.name ?? ''} ${item?.overview ?? ''}`.trim();
    if (!text) return false;
    return this.unsafeTextPattern.test(text);
  }

  // دالة مساعدة لفلترة النتائج (Results) بناءً على النوع
  private filterResults(res: any) {
    return {
      ...res,
      results: (res?.results ?? []).filter((item: any) =>
        item &&
        item.adult !== true &&
        !this.isUnsafe(item) &&
        !item.genre_ids?.some((id: number) => this.excludedGenres.includes(id))
      ),
    };
  }

  // 🎬 Movies
  getTrending(): Observable<any> {
    if (!this.isBrowser) return of({ results: [], total_pages: 0, total_results: 0 });
    return this.http.get(`${this.baseUrl}/trending/movie/day?api_key=${this.apiKey}&include_adult=false`).pipe(
      map(res => this.filterResults(res))
    );
  }

  getPopular(page: number = 1): Observable<any> {
    if (!this.isBrowser) return of({ results: [], total_pages: 0, total_results: 0 });
    return this.http.get(`${this.baseUrl}/movie/popular?api_key=${this.apiKey}&page=${page}&include_adult=false`).pipe(
      map(res => this.filterResults(res))
    );
  }

  // 📺 TV Shows
  getTVShows(page: number = 1): Observable<any> {
    if (!this.isBrowser) return of({ results: [], total_pages: 0, total_results: 0 });
    return this.http.get(`${this.baseUrl}/tv/popular?api_key=${this.apiKey}&page=${page}&include_adult=false`).pipe(
      map(res => this.filterResults(res))
    );
  }

  // 🔍 Search
  searchMulti(query: string): Observable<any> {
    if (!this.isBrowser) return of({ results: [], total_pages: 0, total_results: 0 });
    return this.http.get(`${this.baseUrl}/search/multi?api_key=${this.apiKey}&query=${query}&include_adult=false`).pipe(
      map(res => this.filterResults(res))
    );
  }

  searchMovies(query: string): Observable<any> {
    if (!this.isBrowser) return of({ results: [], total_pages: 0, total_results: 0 });
    return this.http.get(`${this.baseUrl}/search/movie?api_key=${this.apiKey}&query=${query}&include_adult=false`).pipe(
      map(res => this.filterResults(res))
    );
  }

  // 🎥 Movie Details
  getMovieDetails(id: number): Observable<any> {
    if (!this.isBrowser) return of(null);
    return this.http.get(`${this.baseUrl}/movie/${id}?api_key=${this.apiKey}`);
  }

  // 🎭 Cast
  getMovieCast(id: number): Observable<any> {
    if (!this.isBrowser) return of({ cast: [], crew: [] });
    return this.http.get(`${this.baseUrl}/movie/${id}/credits?api_key=${this.apiKey}`);
  }

  // 🎬 Videos
  getMovieVideos(id: number): Observable<any> {
    if (!this.isBrowser) return of({ results: [] });
    return this.http.get(`${this.baseUrl}/movie/${id}/videos?api_key=${this.apiKey}`);
  }

  // 📺 TV Details & Videos
  getTVDetails(id: number): Observable<any> {
    if (!this.isBrowser) return of(null);
    return this.http.get(`${this.baseUrl}/tv/${id}?api_key=${this.apiKey}`);
  }

  getTVVideos(id: number): Observable<any> {
    if (!this.isBrowser) return of({ results: [] });
    return this.http.get(`${this.baseUrl}/tv/${id}/videos?api_key=${this.apiKey}`);
  }

  // 📂 Genres
  getGenres(type: 'movie' | 'tv'): Observable<any> {
    if (!this.isBrowser) return of({ genres: [] });
    return this.http.get(`${this.baseUrl}/genre/${type}/list?api_key=${this.apiKey}`).pipe(
      map((res: any) => ({
        ...res,
        genres: res.genres.filter((genre: any) => !this.excludedGenres.includes(genre.id))
      }))
    );
  }

  // 🔍 Advanced Discovery (Filtering)
  discover(type: 'movie' | 'tv', page: number = 1, genreId?: string, year?: string): Observable<any> {
    if (!this.isBrowser) return of({ results: [], total_pages: 0, total_results: 0 });
    let url = `${this.baseUrl}/discover/${type}?api_key=${this.apiKey}&page=${page}&include_adult=false`;
    
    // منع البحث عن الأصناف المحظورة حتى لو المستخدم طلبها
    if (genreId && this.excludedGenres.includes(Number(genreId))) {
       genreId = '0'; // إبطال الطلب
    }

    if (genreId) url += `&with_genres=${genreId}`;
    if (year) url += type === 'movie' ? `&primary_release_year=${year}` : `&first_air_date_year=${year}`;
    
    return this.http.get(url).pipe(
      map(res => this.filterResults(res))
    );
  }
}