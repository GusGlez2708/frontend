import { Component, OnInit, PLATFORM_ID, Inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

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

@Component({
  selector: 'app-ships', // Cambiado de app-movies
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './ships.html', // Cambiado de movies.html
  styleUrls: ['./ships.scss'] // Cambiado de movies.scss
})
export class ShipsComponent implements OnInit { // Cambiado de MoviesComponent
  ships: Ship[] = []; // Cambiado de movies
  filteredShips: Ship[] = []; // Cambiado de filteredMovies
  searchQuery = '';
  selectedClass = ''; // Cambiado de selectedGenre
  isLoading = true;
  errorMessage = '';
  
  shipClasses = [ // Cambiado de genres
    'Star Destroyer', 'Corvette', 'Frigate', 'Cruiser', 'Fighter', 
    'Transport', 'Landing Craft', 'Bomber', 'Shuttle', 'Yacht'
  ];

  constructor(
    private http: HttpClient, 
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    this.loadShips(); // Cambiado de loadMovies
  }

  loadShips() { // Cambiado de loadMovies
    // Solo cargar en el navegador, no en SSR
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const startTime = performance.now();
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    this.http.get<Ship[]>('https://flota-imperial-api.onrender.com/api/ships', { headers }).subscribe({ // Cambiado a /api/ships
      next: (data) => {
        const endTime = performance.now();
        console.log(`✅ Naves cargadas en ${(endTime - startTime).toFixed(0)}ms`);
        console.log(`📊 Total de naves: ${data.length}`);
        if (data.length > 0) {
          console.log('🚀 Ejemplo de nave:', data[0]);
          console.log('🚀 ID de primera nave:', data[0].id);
        }
        this.ships = data; // Cambiado de movies
        this.filteredShips = data; // Cambiado de filteredMovies
        this.isLoading = false;
      },
      error: (error) => {
        const endTime = performance.now();
        console.error(`❌ Error después de ${(endTime - startTime).toFixed(0)}ms:`, error);
        this.errorMessage = 'Error al cargar las naves';
        this.isLoading = false;
        
        // Si el token no es válido, redirigir al login
        if (error.status === 401) {
          localStorage.removeItem('token');
          this.router.navigate(['/login']);
        }
      }
    });
  }

  onSearch() {
    this.applyFilters();
  }

  onClassChange() { // Cambiado de onGenreChange
    this.applyFilters();
  }

  applyFilters() {
    this.filteredShips = this.ships.filter(ship => { // Cambiado de filteredMovies = this.movies.filter(movie
      const shipDescription = ship.model || ship.manufacturer || ''; // Usar otras propiedades para búsqueda
      const matchesSearch = ship.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                           shipDescription.toLowerCase().includes(this.searchQuery.toLowerCase());
      
      const matchesClass = !this.selectedClass || ship.class === this.selectedClass; // Cambiado de movieGenre === this.selectedGenre
      
      return matchesSearch && matchesClass;
    });
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }

  onImageError(event: any) {
    // Prevenir loop infinito
    if (event.target.src.startsWith('data:image')) {
      return;
    }
    
    console.log('❌ Error cargando imagen:', event.target.src);
    
    // Usar una imagen SVG inline como fallback
    const placeholder = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='450'%3E%3Crect width='300' height='450' fill='%23333'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='20' fill='%23999'%3ESin Imagen%3C/text%3E%3C/svg%3E`;
    event.target.src = placeholder;
  }

  // Se elimina getStars ya que no aplica a naves
}
