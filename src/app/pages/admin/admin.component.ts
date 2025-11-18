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
  created_at?: string;
}

interface DashboardStats {
  totalShips: number;
  totalUsers: number;
  totalMissions: number;
  totalConqueredPlanets: number;
}

interface User {
  id: string;
  username: string;
  rol: string; // Cambiado de role a rol
  avatar_url?: string;
  banned?: boolean;
  created_at: string;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent implements OnInit {
  currentView: 'dashboard' | 'ships' | 'users' = 'dashboard'; // Cambiado de movies a ships
  
  stats: DashboardStats = {
    totalShips: 0, // Cambiado de totalMovies
    totalUsers: 0,
    totalMissions: 0, // Nuevo
    totalConqueredPlanets: 0 // Nuevo
  };
  
  ships: Ship[] = []; // Cambiado de movies
  users: User[] = [];
  isLoading = true;
  errorMessage = '';
  
  // Ship form
  showShipForm = false; // Cambiado de showMovieForm
  editingShip: Ship | null = null; // Cambiado de editingMovie
  shipForm = { // Cambiado de movieForm
    name: '', // Cambiado de title
    model: '', // Nuevo
    manufacturer: '', // Nuevo
    cost_in_credits: 0, // Nuevo
    length: 0, // Nuevo
    max_atmosphering_speed: '', // Nuevo
    crew: 0, // Nuevo
    passengers: 0, // Nuevo
    cargo_capacity: 0, // Nuevo
    hyperdrive_rating: '', // Nuevo
    class: 'Star Destroyer', // Cambiado de genre
    commander: '', // Cambiado de director
    image_url: '' // Cambiado de poster_url
  };
  
  shipClasses = [ // Cambiado de genres
    'Star Destroyer', 'Corvette', 'Frigate', 'Cruiser', 'Fighter', 
    'Transport', 'Landing Craft', 'Bomber', 'Shuttle', 'Yacht'
  ];
  
  private apiUrl = 'https://flota-imperial-api.onrender.com/api';

  constructor(
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    this.checkAdminAccess();
    this.loadDashboard();
  }

  checkAdminAccess() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      if (user.rol !== 'admin') { // Cambiado de role a rol
        alert('Acceso denegado. Solo administradores pueden acceder.');
        this.router.navigate(['/ships']); // Cambiado de /movies
      }
    } else {
      this.router.navigate(['/login']);
    }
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

  loadDashboard() {
    this.isLoading = true;
    
    // Cargar estadísticas del dashboard
    this.http.get<any>(`${this.apiUrl}/admin/dashboard`, { headers: this.getHeaders() })
      .subscribe({
        next: (data) => {
          this.stats.totalUsers = data.usersCount || 0;
          this.stats.totalShips = data.shipsCount || 0; // Cambiado de moviesCount
          this.stats.totalMissions = data.missionsCount || 0; // Nuevo
          this.stats.totalConqueredPlanets = data.conqueredPlanetsCount || 0; // Nuevo
          console.log('✅ Dashboard cargado:', data);
          this.isLoading = false;
        },
        error: (error) => {
          console.error('❌ Error al cargar dashboard:', error);
          this.isLoading = false;
        }
      });
  }

  loadShips() { // Cambiado de loadMovies
    this.http.get<Ship[]>(`${this.apiUrl}/ships`, { headers: this.getHeaders() }) // Cambiado a /api/ships
      .subscribe({
        next: (data) => {
          this.ships = data; // Cambiado de movies
          console.log(`✅ ${data.length} naves cargadas`); // Cambiado de películas
        },
        error: (error) => {
          console.error('❌ Error al cargar naves:', error); // Cambiado de películas
        }
      });
  }

  switchView(view: 'dashboard' | 'ships' | 'users') { // Cambiado de movies a ships
    this.currentView = view;
    
    if (view === 'ships') { // Cambiado de movies
      this.loadShips(); // Cambiado de loadMovies
    } else if (view === 'users') {
      this.loadUsers();
    }
  }

  loadUsers() {
    this.http.get<User[]>(`${this.apiUrl}/admin/users`, { headers: this.getHeaders() })
      .subscribe({
        next: (data) => {
          this.users = data;
          console.log(`✅ ${data.length} usuarios cargados`);
        },
        error: (error) => {
          console.error('❌ Error al cargar usuarios:', error);
        }
      });
  }

  changeUserRole(user: User, newRol: string) { // Cambiado de newRole a newRol
    if (!confirm(`¿Cambiar rol de "${user.username}" a ${newRol}?`)) { // Cambiado de newRole a newRol
      return;
    }

    this.http.put(`${this.apiUrl}/admin/users/${user.id}/role`, { rol: newRol }, { headers: this.getHeaders() }) // Cambiado de role a rol
      .subscribe({
        next: () => {
          console.log('✅ Rol actualizado');
          alert(`Rol de ${user.username} cambiado a ${newRol}`); // Cambiado de newRole a newRol
          this.loadUsers();
          this.loadDashboard(); // Actualizar stats si es necesario
        },
        error: (error) => {
          console.error('❌ Error al cambiar rol:', error);
          alert('Error al cambiar rol: ' + (error.error?.message || 'Error desconocido'));
        }
      });
  }

  toggleUserBan(user: User) {
    const action = user.banned ? 'desbanear' : 'banear';
    if (!confirm(`¿Estás seguro de ${action} a "${user.username}"?`)) {
      return;
    }

    this.http.put(`${this.apiUrl}/admin/users/${user.id}/ban`, {}, { headers: this.getHeaders() })
      .subscribe({
        next: () => {
          console.log(`✅ Usuario ${action}do`);
          alert(`Usuario ${user.username} ${action}do correctamente`);
          this.loadUsers();
        },
        error: (error) => {
          console.error(`❌ Error al ${action} usuario:`, error);
          alert(`Error al ${action} usuario: ` + (error.error?.message || 'Error desconocido'));
        }
      });
  }

  openShipForm(ship?: Ship) { // Cambiado de openMovieForm
    if (ship) {
      this.editingShip = ship; // Cambiado de editingMovie
      this.shipForm = { // Cambiado de movieForm
        name: ship.name, // Cambiado de title
        model: ship.model || '',
        manufacturer: ship.manufacturer || '',
        cost_in_credits: ship.cost_in_credits || 0,
        length: ship.length || 0,
        max_atmosphering_speed: ship.max_atmosphering_speed || '',
        crew: ship.crew || 0,
        passengers: ship.passengers || 0,
        cargo_capacity: ship.cargo_capacity || 0,
        hyperdrive_rating: ship.hyperdrive_rating || '',
        class: ship.class || 'Star Destroyer', // Cambiado de genre
        commander: ship.commander || '', // Cambiado de director
        image_url: ship.image_url || '' // Cambiado de poster_url
      };
    } else {
      this.editingShip = null; // Cambiado de editingMovie
      this.shipForm = { // Cambiado de movieForm
        name: '',
        model: '',
        manufacturer: '',
        cost_in_credits: 0,
        length: 0,
        max_atmosphering_speed: '',
        crew: 0,
        passengers: 0,
        cargo_capacity: 0,
        hyperdrive_rating: '',
        class: 'Star Destroyer',
        commander: '',
        image_url: ''
      };
    }
    this.showShipForm = true; // Cambiado de showMovieForm
  }

  closeShipForm() { // Cambiado de closeMovieForm
    this.showShipForm = false; // Cambiado de showMovieForm
    this.editingShip = null; // Cambiado de editingMovie
    this.isSavingShip = false; // Cambiado de isSavingMovie
  }

  isSavingShip = false; // Cambiado de isSavingMovie

  saveShip() { // Cambiado de saveMovie
    // Prevenir múltiples envíos
    if (this.isSavingShip) { // Cambiado de isSavingMovie
      console.log('⏳ Ya hay una operación en curso...');
      return;
    }

    if (!this.shipForm.name.trim() || !this.shipForm.commander.trim()) { // Cambiado de title y director
      alert('Nombre y comandante son obligatorios'); // Cambiado de Título y director
      return;
    }

    this.isSavingShip = true; // Cambiado de isSavingMovie

    const shipData = { // Cambiado de movieData
      name: this.shipForm.name, // Cambiado de title
      model: this.shipForm.model,
      manufacturer: this.shipForm.manufacturer,
      cost_in_credits: this.shipForm.cost_in_credits,
      length: this.shipForm.length,
      max_atmosphering_speed: this.shipForm.max_atmosphering_speed,
      crew: this.shipForm.crew,
      passengers: this.shipForm.passengers,
      cargo_capacity: this.shipForm.cargo_capacity,
      hyperdrive_rating: this.shipForm.hyperdrive_rating,
      class: this.shipForm.class, // Cambiado de genres
      commander: this.shipForm.commander, // Cambiado de director
      image_url: this.shipForm.image_url // Cambiado de poster_url
    };

    if (this.editingShip) { // Cambiado de editingMovie
      // Actualizar nave
      console.log('📝 Actualizando nave:', this.editingShip.id); // Cambiado de película
      this.http.put(`${this.apiUrl}/ships/${this.editingShip.id}`, shipData, { headers: this.getHeaders() }) // Cambiado a /api/ships
        .subscribe({
          next: () => {
            console.log('✅ Nave actualizada'); // Cambiado de película
            alert('Nave actualizada correctamente'); // Cambiado de película
            this.isSavingShip = false; // Cambiado de isSavingMovie
            this.closeShipForm(); // Cambiado de closeMovieForm
            this.loadShips(); // Cambiado de loadMovies
          },
          error: (error) => {
            console.error('❌ Error al actualizar nave:', error); // Cambiado de película
            alert('Error al actualizar nave: ' + (error.error?.message || 'Error desconocido')); // Cambiado de película
            this.isSavingShip = false; // Cambiado de isSavingMovie
          }
        });
    } else {
      // Crear nueva nave
      console.log('➕ Creando nueva nave'); // Cambiado de película
      this.http.post(`${this.apiUrl}/ships`, shipData, { headers: this.getHeaders() }) // Cambiado a /api/ships
        .subscribe({
          next: () => {
            console.log('✅ Nave creada'); // Cambiado de película
            alert('Nave creada correctamente'); // Cambiado de película
            this.isSavingShip = false; // Cambiado de isSavingMovie
            this.closeShipForm(); // Cambiado de closeMovieForm
            this.loadShips(); // Cambiado de loadMovies
            this.loadDashboard(); // Actualizar stats
          },
          error: (error) => {
            console.error('❌ Error al crear nave:', error); // Cambiado de película
            alert('Error al crear nave: ' + (error.error?.message || 'Error desconocido')); // Cambiado de película
            this.isSavingShip = false; // Cambiado de isSavingMovie
          }
        });
    }
  }

  deletingShipId: string | null = null; // Cambiado de deletingMovieId

  deleteShip(ship: Ship) { // Cambiado de deleteMovie
    // Prevenir múltiples envíos
    if (this.deletingShipId === ship.id) { // Cambiado de deletingMovieId === movie.id
      console.log('⏳ Ya hay una operación en curso...');
      return;
    }

    if (!confirm(`¿Estás seguro de eliminar "${ship.name}"?\n\nEsta acción no se puede deshacer.`)) { // Cambiado de movie.title
      return;
    }

    this.deletingShipId = ship.id; // Cambiado de deletingMovieId = movie.id
    console.log('🗑️ Eliminando nave:', ship.id); // Cambiado de película

    this.http.delete(`${this.apiUrl}/ships/${ship.id}`, { headers: this.getHeaders() }) // Cambiado a /api/ships
      .subscribe({
        next: () => {
          console.log('✅ Nave eliminada'); // Cambiado de película
          this.deletingShipId = null; // Cambiado de deletingMovieId
          alert('Nave eliminada correctamente'); // Cambiado de película
          this.loadShips(); // Cambiado de loadMovies
          this.loadDashboard(); // Actualizar stats
        },
        error: (error) => {
          console.error('❌ Error al eliminar nave:', error); // Cambiado de película
          this.deletingShipId = null; // Cambiado de deletingMovieId
          alert('Error al eliminar nave: ' + (error.error?.message || 'Error desconocido')); // Cambiado de película
        }
      });
  }

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    this.router.navigate(['/login']);
  }
}
