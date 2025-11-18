import { Component, OnInit, PLATFORM_ID, Inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

interface Ship {
  id: string;
  name: string;
  image_url?: string;
}

interface Mission {
  id: string;
  user_id: string;
  ship_id: string;
  title: string;
  description?: string;
  status: string; // Ej: 'Planning', 'In Progress', 'Completed', 'Failed'
  due_date?: string;
  created_at: string;
  ship?: Ship; // Para mostrar detalles de la nave asociada
  profile?: { username: string }; // Para mostrar el usuario que creó la misión
}

@Component({
  selector: 'app-missions', // Cambiado de app-favorites
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './missions.component.html', // Cambiado de favorites.component.html
  styleUrls: ['./missions.component.scss'] // Cambiado de favorites.component.scss
})
export class MissionsComponent implements OnInit { // Cambiado de FavoritesComponent
  missions: Mission[] = []; // Cambiado de favorites
  filteredMissions: Mission[] = []; // Cambiado de filteredMovies
  searchQuery = '';
  isLoading = true;
  errorMessage = '';
  currentUserId: string = '';
  
  // Propiedades para el formulario de misión
  newMissionTitle = '';
  newMissionDescription = '';
  newMissionStatus = 'Planning';
  newMissionDueDate = '';
  newMissionShipId: string | null = null;
  isSubmittingMission = false;
  editingMissionId: string | null = null;

  availableShips: Ship[] = []; // Para el selector de naves

  private apiUrl = 'https://flota-imperial-api.onrender.com/api';

  constructor(
    private http: HttpClient, 
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    // Solo cargar en el navegador, no en SSR
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      this.currentUserId = user.id;
    }

    this.loadMissions(); // Cambiado de loadFavorites
    this.loadAvailableShips();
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

  loadMissions() { // Cambiado de loadFavorites
    this.isLoading = true;
    this.errorMessage = '';

    const startTime = performance.now();
    
    this.http.get<Mission[]>(`${this.apiUrl}/missions`, { headers: this.getHeaders() }).subscribe({ // Cambiado a /api/missions
      next: (data) => {
        const endTime = performance.now();
        console.log(`✅ Misiones cargadas en ${(endTime - startTime).toFixed(0)}ms`);
        console.log(`📊 Total de misiones: ${data.length}`);
        
        this.missions = data; // Cambiado de favorites
        this.filteredMissions = data; // Cambiado de filteredMovies
        this.isLoading = false;
      },
      error: (error) => {
        const endTime = performance.now();
        console.error(`❌ Error después de ${(endTime - startTime).toFixed(0)}ms:`, error);
        this.errorMessage = 'Error al cargar misiones'; // Cambiado de favoritos
        this.isLoading = false;
        
        // Si el token no es válido, redirigir al login
        if (error.status === 401) {
          if (isPlatformBrowser(this.platformId)) {
            localStorage.removeItem('token');
          }
          this.router.navigate(['/login']);
        }
      }
    });
  }

  loadAvailableShips() {
    this.http.get<Ship[]>(`${this.apiUrl}/ships`, { headers: this.getHeaders() }).subscribe({
      next: (data) => {
        this.availableShips = data;
        if (data.length > 0) {
          this.newMissionShipId = data[0].id; // Seleccionar la primera nave por defecto
        }
      },
      error: (error) => {
        console.error('Error al cargar naves disponibles:', error);
      }
    });
  }

  onSearch() {
    if (!this.searchQuery.trim()) {
      this.filteredMissions = this.missions; // Cambiado de filteredMovies = this.movies
      return;
    }

    this.filteredMissions = this.missions.filter(mission => { // Cambiado de this.movies.filter(movie
      const description = mission.description || '';
      return mission.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
             description.toLowerCase().includes(this.searchQuery.toLowerCase());
    });
  }

  createMission() {
    if (!this.newMissionTitle.trim() || !this.newMissionShipId || this.isSubmittingMission) {
      return;
    }

    this.isSubmittingMission = true;
    const missionData = {
      ship_id: this.newMissionShipId,
      title: this.newMissionTitle,
      description: this.newMissionDescription,
      status: this.newMissionStatus,
      due_date: this.newMissionDueDate || null,
      user_id: this.currentUserId // Asegurarse de que el user_id se envía
    };

    this.http.post(`${this.apiUrl}/missions`, missionData, { headers: this.getHeaders() }).subscribe({
      next: () => {
        console.log('✅ Misión creada correctamente');
        this.resetMissionForm();
        this.loadMissions();
      },
      error: (error) => {
        console.error('❌ Error al crear misión:', error);
        alert('Error al crear misión: ' + (error.error?.message || 'Error desconocido'));
        this.isSubmittingMission = false;
      }
    });
  }

  editMission(mission: Mission) {
    this.editingMissionId = mission.id;
    this.newMissionTitle = mission.title;
    this.newMissionDescription = mission.description || '';
    this.newMissionStatus = mission.status;
    this.newMissionDueDate = mission.due_date ? mission.due_date.split('T')[0] : ''; // Formato YYYY-MM-DD
    this.newMissionShipId = mission.ship_id;

    // Scroll al formulario
    const formElement = document.querySelector('.missions__new-mission');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  updateMission() {
    if (!this.editingMissionId || !this.newMissionTitle.trim() || !this.newMissionShipId || this.isSubmittingMission) {
      return;
    }

    this.isSubmittingMission = true;
    const missionData = {
      ship_id: this.newMissionShipId,
      title: this.newMissionTitle,
      description: this.newMissionDescription,
      status: this.newMissionStatus,
      due_date: this.newMissionDueDate || null,
      user_id: this.currentUserId // Asegurarse de que el user_id se envía
    };

    this.http.put(`${this.apiUrl}/missions/${this.editingMissionId}`, missionData, { headers: this.getHeaders() }).subscribe({
      next: () => {
        console.log('✅ Misión actualizada correctamente');
        this.resetMissionForm();
        this.loadMissions();
      },
      error: (error) => {
        console.error('❌ Error al actualizar misión:', error);
        alert('Error al actualizar misión: ' + (error.error?.message || 'Error desconocido'));
        this.isSubmittingMission = false;
      }
    });
  }

  deleteMission(missionId: string) {
    if (!confirm('¿Estás seguro de eliminar esta misión?')) {
      return;
    }

    this.http.delete(`${this.apiUrl}/missions/${missionId}`, { headers: this.getHeaders() }).subscribe({
      next: () => {
        console.log('✅ Misión eliminada correctamente');
        this.loadMissions();
      },
      error: (error) => {
        console.error('❌ Error al eliminar misión:', error);
        alert('Error al eliminar misión: ' + (error.error?.message || 'Error desconocido'));
      }
    });
  }

  resetMissionForm() {
    this.editingMissionId = null;
    this.newMissionTitle = '';
    this.newMissionDescription = '';
    this.newMissionStatus = 'Planning';
    this.newMissionDueDate = '';
    // Mantener newMissionShipId si ya hay una nave seleccionada, o resetear a la primera
    this.newMissionShipId = this.availableShips.length > 0 ? this.availableShips[0].id : null;
    this.isSubmittingMission = false;
  }

  isMyMission(mission: Mission): boolean {
    return mission.user_id === this.currentUserId;
  }

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    this.router.navigate(['/login']);
  }
}
