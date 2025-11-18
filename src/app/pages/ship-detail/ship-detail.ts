import { Component, OnInit, PLATFORM_ID, Inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';

interface Ship {
  id: string;
  name: string;
  model?: string;
  manufacturer?: string;
  cost_in_credits?: number;
  length?: number;
  max_atmosphering_speed?: string;
  crew?: number;
  passengers?: number;
  cargo_capacity?: number;
  hyperdrive_rating?: string;
  class?: string; // ship_class
  commander?: string;
  image_url?: string;
  created_at: string;
}

interface ConqueredPlanet {
  id: string;
  user_id: string;
  ship_id: string;
  name: string;
  region?: string;
  sector?: string;
  system?: string;
  inhabitants?: string;
  status_notes: string; // La 'notacion' sobre el estado del planeta
  created_at: string;
  username?: string;
}

@Component({
  selector: 'app-ship-detail', // Cambiado de app-movie-detail
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './ship-detail.html', // Cambiado de movie-detail.html
  styleUrls: ['./ship-detail.scss'] // Cambiado de movie-detail.scss
})
export class ShipDetailComponent implements OnInit { // Cambiado de MovieDetailComponent
  ship: Ship | null = null; // Cambiado de movie
  conqueredPlanets: ConqueredPlanet[] = []; // Cambiado de reviews
  isLoading = true;
  errorMessage = '';
  
  // Formulario de planeta
  newPlanetName = '';
  newPlanetStatusNotes = '';
  isSubmittingPlanet = false;
  
  // Editar planeta
  editingPlanetId: string | null = null;
  currentUserId: string = '';
  
  private apiUrl = 'https://flota-imperial-api.onrender.com/api';
  private shipId: string = ''; // Cambiado de movieId

  constructor(
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    // Solo cargar en el navegador, no en SSR
    if (!isPlatformBrowser(this.platformId)) {
      this.isLoading = false;
      return;
    }

    // Obtener ID del usuario actual
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      this.currentUserId = user.id;
    }

    this.route.params.subscribe(params => {
      this.shipId = params['id']; // Cambiado de movieId
      if (this.shipId && this.shipId.trim() !== '') {
        this.loadShipDetail(); // Cambiado de loadMovieDetail
        this.loadConqueredPlanets(); // Cambiado de loadReviews
      } else {
        this.errorMessage = 'ID de nave inválido'; // Cambiado de película
        this.isLoading = false;
      }
    });
  }

  getHeaders(): HttpHeaders {
    let token = '';
    if (isPlatformBrowser(this.platformId)) {
      token = localStorage.getItem('token') || '';
    }
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  loadShipDetail() { // Cambiado de loadMovieDetail
    this.isLoading = true;
    this.errorMessage = '';

    console.log('Cargando nave con ID:', this.shipId); // Cambiado de película
    console.log('URL completa:', `${this.apiUrl}/ships/${this.shipId}`); // Cambiado a /ships

    this.http.get<Ship>(`${this.apiUrl}/ships/${this.shipId}`, { headers: this.getHeaders() }) // Cambiado a Ship y /ships
      .subscribe({
        next: (data) => {
          console.log('Nave recibida:', data); // Cambiado de película
          console.log('Nombre:', data.name); // Cambiado de título
          console.log('Modelo:', data.model); // Cambiado de synopsis
          this.ship = data; // Cambiado de movie
          this.isLoading = false;
          console.log('Estado después de asignar - isLoading:', this.isLoading, 'ship:', this.ship); // Cambiado de movie
          // Forzar detección de cambios para SSR
          this.cdr.detectChanges();
          console.log('Detección de cambios forzada');
        },
        error: (error) => {
          console.error('Error al cargar nave:', error); // Cambiado de película
          console.error('Status:', error.status);
          console.error('URL que falló:', error.url);
          this.errorMessage = 'Error al cargar la nave'; // Cambiado de película
          this.isLoading = false;
          
          if (error.status === 401) {
            if (isPlatformBrowser(this.platformId)) {
              localStorage.removeItem('token');
            }
            this.router.navigate(['/login']);
          }
        }
      });
  }

  loadConqueredPlanets() { // Cambiado de loadReviews
    this.http.get<ConqueredPlanet[]>(`${this.apiUrl}/planets/ship/${this.shipId}`, { headers: this.getHeaders() }) // Cambiado a ConqueredPlanet[] y /planets/ship/:shipId
      .subscribe({
        next: (data) => {
          this.conqueredPlanets = data; // Cambiado de reviews
        },
        error: (error) => {
          console.error('Error al cargar planetas conquistados:', error); // Cambiado de reviews
        }
      });
  }

  submitConqueredPlanet() { // Cambiado de submitReview
    if (!this.newPlanetName.trim() || !this.newPlanetStatusNotes.trim() || this.isSubmittingPlanet) {
      return;
    }

    this.isSubmittingPlanet = true;

    if (this.editingPlanetId) {
      // Actualizar planeta existente
      this.http.put(`${this.apiUrl}/planets/${this.editingPlanetId}`, { // Cambiado a /planets
        name: this.newPlanetName,
        status_notes: this.newPlanetStatusNotes
      }, { headers: this.getHeaders() })
        .subscribe({
          next: () => {
            console.log('✅ Planeta actualizado correctamente'); // Cambiado de review
            this.cancelEditPlanet(); // Cambiado de cancelEditReview
            this.loadConqueredPlanets(); // Cambiado de loadReviews
          },
          error: (error) => {
            console.error('❌ Error al actualizar planeta:', error); // Cambiado de review
            alert('Error al actualizar planeta: ' + (error.error?.message || 'Error desconocido')); // Cambiado de review
            this.isSubmittingPlanet = false;
          }
        });
    } else {
      // Crear nuevo planeta
      this.http.post(`${this.apiUrl}/planets`, { // Cambiado a /planets
        ship_id: this.shipId,
        name: this.newPlanetName,
        status_notes: this.newPlanetStatusNotes
      }, { headers: this.getHeaders() })
        .subscribe({
          next: () => {
            console.log('✅ Planeta registrado correctamente'); // Cambiado de review
            this.newPlanetName = '';
            this.newPlanetStatusNotes = '';
            this.isSubmittingPlanet = false;
            this.loadConqueredPlanets(); // Cambiado de loadReviews
          },
          error: (error) => {
            console.error('❌ Error al registrar planeta:', error); // Cambiado de review
            alert('Error al registrar planeta: ' + (error.error?.message || 'Error desconocido')); // Cambiado de review
            this.isSubmittingPlanet = false;
          }
        });
    }
  }

  editConqueredPlanet(planet: ConqueredPlanet) { // Cambiado de editReview
    this.editingPlanetId = planet.id;
    this.newPlanetName = planet.name;
    this.newPlanetStatusNotes = planet.status_notes;
    
    // Scroll al formulario
    const formElement = document.querySelector('.ship-detail__new-planet'); // Cambiado de movie-detail__new-review
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  cancelEditPlanet() { // Cambiado de cancelEditReview
    this.editingPlanetId = null;
    this.newPlanetName = '';
    this.newPlanetStatusNotes = '';
    this.isSubmittingPlanet = false;
  }

  deleteConqueredPlanet(planet: ConqueredPlanet) { // Cambiado de deleteReview
    if (!confirm(`¿Estás seguro de eliminar este planeta conquistado?\n\nEsta acción no se puede deshacer.`)) { // Cambiado de reseña
      return;
    }

    this.http.delete(`${this.apiUrl}/planets/${planet.id}`, { headers: this.getHeaders() }) // Cambiado a /planets
      .subscribe({
        next: () => {
          console.log('✅ Planeta eliminado correctamente'); // Cambiado de review
          alert('Planeta eliminado correctamente'); // Cambiado de reseña
          this.loadConqueredPlanets(); // Cambiado de loadReviews
        },
        error: (error) => {
          console.error('❌ Error al eliminar planeta:', error); // Cambiado de review
          alert('Error al eliminar planeta: ' + (error.error?.message || 'Error desconocido')); // Cambiado de review
        }
      });
  }

  isMyPlanet(planet: ConqueredPlanet): boolean { // Cambiado de isMyReview
    return planet.user_id === this.currentUserId;
  }

  goBack() {
    this.router.navigate(['/ships']); // Cambiado de /movies
  }
}
