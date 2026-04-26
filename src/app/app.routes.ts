import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: "", redirectTo: "Home", pathMatch: "full" },
  {
    path: "Home",
    loadComponent: () => import('../commpenets/home/home.component').then(m => m.HomeComponent),
    title: "Home"
  },
  {
    path: "MoviesPage",
    loadComponent: () => import('../commpenets/movies-page/movies-page.component').then(m => m.MoviesPageComponent),
    title: "Movies"
  },
  {
    path: "TVShowsPage",
    loadComponent: () => import('../commpenets/tvshows-page/tvshows-page.component').then(m => m.TVShowsPageComponent),
    title: "TV Shows"
  },
  {
    path: "DetailsPage/:type/:id",
    loadComponent: () => import('../commpenets/details-page/details-page.component').then(m => m.DetailsPageComponent),
    title: "Details",
    canActivate: [authGuard]
  },
  {
    path: "Favorites",
    loadComponent: () => import('../commpenets/favorites/favorites.component').then(m => m.FavoritesComponent),
    title: "Favorites",
    canActivate: [authGuard]
  },
  {
    path: "Login",
    loadComponent: () => import('../commpenets/login/login.component').then(m => m.LoginComponent),
    title: "Login"
  },
  {
    path: "Register",
    loadComponent: () => import('../commpenets/register/register.component').then(m => m.RegisterComponent),
    title: "Register"
  },
];
