/**
 * Controlador - Coordina la interacción entre el Modelo y la Vista
 */

import TMDBModel from '../modelo/tmdbModel.js';
import MovieView from '../vista/movieView.js';
import { API_KEY } from '../config.js';

class AppController {
    constructor() {
        // Verificar que la API key esté configurada
        if (!API_KEY || API_KEY === 'TU_API_KEY_AQUI') {
            console.error('Error: API Key no configurada. Por favor, configura tu API Key en config.js');
            alert('Error: API Key no configurada. Por favor, configura tu API Key en config.js');
            return;
        }

        this.model = new TMDBModel(API_KEY);
        this.view = new MovieView();
        
        this.currentPage = 1;
        this.totalPages = 1;
        this.currentSection = 'popular';
        this.currentSearchQuery = null;
        this.isSearchMode = false;

        this.init();
    }

    /**
     * Inicializa la aplicación
     */
    init() {
        this.setupEventListeners();
        this.loadMovies('popular');
    }

    /**
     * Configura los event listeners
     */
    setupEventListeners() {
        // Logo clickeable para volver al inicio
        const logo = document.getElementById('logo-home');
        if (logo) {
            logo.addEventListener('click', () => {
                this.currentSearchQuery = null;
                this.isSearchMode = false;
                this.view.hideClearSearch();
                this.view.clearSearchInput();
                window.scrollTo({ top: 0, behavior: 'smooth' });
                this.loadMovies('popular');
            });
        }

        // Botones de navegación
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const section = btn.dataset.section;
                this.currentSearchQuery = null;
                this.isSearchMode = false;
                this.view.hideClearSearch();
                this.view.clearSearchInput();
                this.loadMovies(section);
            });
        });

        // Búsqueda
        const searchBtn = document.getElementById('search-btn');
        searchBtn.addEventListener('click', () => this.handleSearch());

        const searchInput = this.view.searchInput;
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch();
            }
        });

        // Limpiar búsqueda
        this.view.clearSearchBtn.addEventListener('click', () => {
            this.currentSearchQuery = null;
            this.isSearchMode = false;
            this.view.hideClearSearch();
            this.view.clearSearchInput();
            this.loadMovies(this.currentSection);
        });

        // Modal
        this.view.closeModalBtn.addEventListener('click', () => {
            this.view.hideMovieModal();
        });

        this.view.modal.addEventListener('click', (e) => {
            if (e.target === this.view.modal) {
                this.view.hideMovieModal();
            }
        });

        // Cerrar modal con ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.view.modal.style.display === 'block') {
                this.view.hideMovieModal();
            }
        });
    }

    /**
     * Maneja la búsqueda de películas
     */
    async handleSearch() {
        const query = this.view.getSearchInput().trim();
        
        if (!query) {
            return;
        }

        this.currentSearchQuery = query;
        this.isSearchMode = true;
        this.currentPage = 1;
        this.view.showClearSearch();
        await this.searchMovies(query);
    }

    /**
     * Carga películas según la sección
     * @param {string} section - Sección a cargar (popular, top-rated, upcoming)
     */
    async loadMovies(section) {
        try {
            this.currentSection = section;
            this.currentPage = 1;
            this.view.updateActiveNavButton(section);
            this.view.showLoading();

            let data;
            let title;

            switch (section) {
                case 'popular':
                    data = await this.model.getPopularMovies(1);
                    title = 'Películas Populares';
                    break;
                case 'top-rated':
                    data = await this.model.getTopRatedMovies(1);
                    title = 'Películas Mejor Valoradas';
                    break;
                case 'upcoming':
                    data = await this.model.getUpcomingMovies(1);
                    title = 'Películas Próximas';
                    break;
                default:
                    throw new Error('Sección no válida');
            }

            this.currentPage = data.currentPage;
            this.totalPages = data.totalPages;

            this.view.updateSectionTitle(title);
            this.view.renderMovies(data.movies, (movieId) => this.showMovieDetails(movieId));
            this.view.updatePagination(
                this.currentPage,
                this.totalPages,
                () => this.goToPreviousPage(),
                () => this.goToNextPage()
            );
            this.view.hideLoading();
        } catch (error) {
            console.error('Error al cargar películas:', error);
            this.view.hideLoading();
            this.view.showError(`Error al cargar las películas: ${error.message}`);
        }
    }

    /**
     * Busca películas
     * @param {string} query - Término de búsqueda
     */
    async searchMovies(query) {
        try {
            this.view.showLoading();
            const data = await this.model.searchMovies(query, this.currentPage);

            this.currentPage = data.currentPage;
            this.totalPages = data.totalPages;

            this.view.updateSectionTitle(`Resultados de búsqueda: "${query}"`);
            this.view.renderMovies(data.movies, (movieId) => this.showMovieDetails(movieId));
            this.view.updatePagination(
                this.currentPage,
                this.totalPages,
                () => this.goToPreviousPage(),
                () => this.goToNextPage()
            );
            this.view.hideLoading();
        } catch (error) {
            console.error('Error al buscar películas:', error);
            this.view.hideLoading();
            this.view.showError(`Error al buscar películas: ${error.message}`);
        }
    }

    /**
     * Muestra los detalles de una película
     * @param {number} movieId - ID de la película
     */
    async showMovieDetails(movieId) {
        try {
            this.view.showLoading();
            const movieDetails = await this.model.getMovieDetails(movieId);
            this.view.hideLoading();
            this.view.showMovieModal(movieDetails);
        } catch (error) {
            console.error('Error al cargar detalles de la película:', error);
            this.view.hideLoading();
            this.view.showError(`Error al cargar los detalles: ${error.message}`);
        }
    }

    /**
     * Va a la página anterior
     */
    async goToPreviousPage() {
        if (this.currentPage <= 1) return;

        this.currentPage--;
        await this.loadCurrentPage();
    }

    /**
     * Va a la página siguiente
     */
    async goToNextPage() {
        if (this.currentPage >= this.totalPages) return;

        this.currentPage++;
        await this.loadCurrentPage();
    }

    /**
     * Carga la página actual
     */
    async loadCurrentPage() {
        try {
            this.view.showLoading();

            let data;
            let title;

            if (this.isSearchMode && this.currentSearchQuery) {
                data = await this.model.searchMovies(this.currentSearchQuery, this.currentPage);
                title = `Resultados de búsqueda: "${this.currentSearchQuery}"`;
            } else {
                switch (this.currentSection) {
                    case 'popular':
                        data = await this.model.getPopularMovies(this.currentPage);
                        title = 'Películas Populares';
                        break;
                    case 'top-rated':
                        data = await this.model.getTopRatedMovies(this.currentPage);
                        title = 'Películas Mejor Valoradas';
                        break;
                    case 'upcoming':
                        data = await this.model.getUpcomingMovies(this.currentPage);
                        title = 'Películas Próximas';
                        break;
                }
            }

            this.currentPage = data.currentPage;
            this.totalPages = data.totalPages;

            this.view.updateSectionTitle(title);
            this.view.renderMovies(data.movies, (movieId) => this.showMovieDetails(movieId));
            this.view.updatePagination(
                this.currentPage,
                this.totalPages,
                () => this.goToPreviousPage(),
                () => this.goToNextPage()
            );
            
            // Scroll al inicio
            window.scrollTo({ top: 0, behavior: 'smooth' });
            this.view.hideLoading();
        } catch (error) {
            console.error('Error al cargar la página:', error);
            this.view.hideLoading();
            this.view.showError(`Error al cargar la página: ${error.message}`);
        }
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new AppController();
});

