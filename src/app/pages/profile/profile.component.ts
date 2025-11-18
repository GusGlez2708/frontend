import { Component, OnInit, PLATFORM_ID, Inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

interface User {
  id: string;
  email: string;
  username: string;
  rol: string; // Cambiado de role a rol
  avatar_url?: string;
  ship_id?: string; // Nuevo: ID de la nave asignada al usuario
}

interface Ship {
  id: string;
  name: string;
}

interface Stats {
  totalMissions: number; // Cambiado de totalFavorites
  totalConqueredPlanets: number; // Cambiado de totalReviews
  // averageRating: number; // Eliminado
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  stats: Stats = {
    totalMissions: 0, // Cambiado de totalFavorites
    totalConqueredPlanets: 0, // Cambiado de totalReviews
    // averageRating: 0 // Eliminado
  };
  isLoading = true;
  errorMessage = '';
  
  // Edit mode
  isEditing = false;
  editUsername = '';
  editShipId: string | null = null; // Nuevo: para editar la nave del usuario
  availableShips: Ship[] = []; // Nuevo: lista de naves disponibles
  
  private apiUrl = 'https://flota-imperial-api.onrender.com/api';

  constructor(
    private http: HttpClient, 
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    this.loadProfile();
    this.loadAvailableShips(); // Cargar naves disponibles
  }

  loadProfile() {
    // Solo cargar en el navegador, no en SSR
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    // Cargar datos del usuario desde localStorage
    const userStr = localStorage.getItem('user');
    if (userStr) {
      this.user = JSON.parse(userStr);
      this.editUsername = this.user?.username || '';
      this.editShipId = this.user?.ship_id || null; // Asignar la nave actual
    }

    // Cargar estadísticas
    this.loadStats();
  }

  loadStats() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    // Cargar estadísticas desde el backend
    this.http.get<Stats>(`${this.apiUrl}/profile/stats`, { headers }).subscribe({
      next: (stats) => {
        this.stats = stats;
        console.log('✅ Estadísticas cargadas:', stats);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error al cargar estadísticas:', error);
        this.errorMessage = 'Error al cargar estadísticas';
        this.isLoading = false;
      }
    });
  }

  loadAvailableShips() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    this.http.get<Ship[]>(`${this.apiUrl}/ships`, { headers }).subscribe({
      next: (data) => {
        this.availableShips = data;
      },
      error: (error) => {
        console.error('Error al cargar naves disponibles:', error);
      }
    });
  }

  toggleEdit() {
    this.isEditing = !this.isEditing;
    if (!this.isEditing && this.user) {
      this.editUsername = this.user.username;
      this.editShipId = this.user.ship_id || null;
    }
  }

  saveProfile() {
    if (!this.editUsername.trim()) {
      return;
    }

    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    const updateData: any = { username: this.editUsername };
    if (this.editShipId) {
      updateData.ship_id = this.editShipId;
    } else {
      updateData.ship_id = null; // Permitir desasignar nave
    }

    this.http.put<User>(`${this.apiUrl}/profile`, updateData, { headers }).subscribe({ // Especificado el tipo <User>
      next: (updatedUser) => { // Eliminado el tipo explícito aquí
        console.log('✅ Perfil actualizado:', updatedUser);
        if (this.user && isPlatformBrowser(this.platformId)) {
          this.user.username = updatedUser.username;
          this.user.ship_id = updatedUser.ship_id;
          localStorage.setItem('user', JSON.stringify(this.user));
        }
        this.isEditing = false;
        alert('Perfil actualizado correctamente');
      },
      error: (error) => {
        console.error('❌ Error al actualizar perfil:', error);
        alert('Error al actualizar perfil: ' + (error.error?.message || 'Error desconocido'));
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

  getRoleBadgeClass(): string {
    if (this.user?.rol === 'admin') { // Cambiado de role a rol
      return 'profile__badge--admin';
    }
    return 'profile__badge--user';
  }

  getRoleLabel(): string {
    if (this.user?.rol === 'admin') { // Cambiado de role a rol
      return 'Administrador';
    }
    return 'Usuario';
  }

  // Nuevo método para obtener el nombre de la nave asignada
  getAssignedShipName(): string {
    if (this.user?.ship_id) {
      const assignedShip = this.availableShips.find(s => s.id === this.user?.ship_id);
      return assignedShip?.name || 'Nave Desconocida';
    }
    return 'Ninguna';
  }
}
