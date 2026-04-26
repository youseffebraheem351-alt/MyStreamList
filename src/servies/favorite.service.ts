import { Injectable, signal, computed, inject } from '@angular/core';
import { ToastService } from './toast.service';

@Injectable({
  providedIn: 'root'
})
export class FavoriteService {
  private favorites = signal<any[]>([]);
  private toast = inject(ToastService);

  // Computed signal for the count to be used in Navbar
  favCount = computed(() => this.favorites().length);

  getFavorites() {
    return this.favorites;
  }

  addToFavorites(item: any) {
    if (!this.favorites().find(f => f.id === item.id)) {
      this.favorites.update(prev => [...prev, item]);
      this.toast.show(`${item.title || item.name} added to favorites!`, 'success');
    }
  }

  removeFromFavorites(id: number) {
    const item = this.favorites().find(f => f.id === id);
    if (item) {
      this.favorites.update(prev => prev.filter(f => f.id !== id));
      this.toast.show(`${item.title || item.name} removed from favorites`, 'info');
    }
  }

  isFavorite(id: number) {
    return !!this.favorites().find(f => f.id === id);
  }
}
