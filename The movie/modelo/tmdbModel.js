/**
 * Modelo - Maneja la lógica de negocio y la interacción con la API de TMDB
 */

class TMDBModel {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseURL = 'https://api.themoviedb.org/3';
        this.imageBaseURL = 'https://image.tmdb.org/t/p/w500';
        this.language = 'es-ES';
    }

    /**
     * Realiza una petición a la API de TMDB
     * @param {string} endpoint - Endpoint de la API
     * @param {Object} params - Parámetros adicionales
     * @returns {Promise<Object>} - Respuesta de la API
     */
    async fetchAPI(endpoint, params = {}) {
        try {
            // Validar que la API key esté configurada
            if (!this.apiKey || this.apiKey === 'TU_API_KEY_AQUI') {
                throw new Error('API Key no configurada. Por favor, configura tu API Key en config.js');
            }

            // Construir parámetros de consulta
            const queryParams = new URLSearchParams({
                api_key: this.apiKey,
                language: this.language,
                ...params
            });

            const url = `${this.baseURL}${endpoint}?${queryParams}`;
            
            console.log('Realizando petición a:', url.replace(this.apiKey, 'API_KEY_HIDDEN')); // Log sin exponer la key
            
            const response = await fetch(url);

            if (!response.ok) {
                // Intentar obtener más información del error
                let errorMessage = `Error en la API: ${response.status} ${response.statusText}`;
                try {
                    const errorData = await response.json();
                    if (errorData.status_message) {
                        errorMessage = `Error ${response.status}: ${errorData.status_message}`;
                    }
                } catch (e) {
                    // Si no se puede parsear el error, usar el mensaje por defecto
                }
                
                if (response.status === 401) {
                    errorMessage = 'Error 401: No autorizado. Verifica que tu API Key sea válida y esté correctamente configurada en config.js';
                }
                
                throw new Error(errorMessage);
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error en fetchAPI:', error);
            throw error;
        }
    }

    /**
     * Obtiene películas populares
     * @param {number} page - Número de página
     * @returns {Promise<Object>} - Objeto con resultados y paginación
     */
    async getPopularMovies(page = 1) {
        try {
            const data = await this.fetchAPI('/movie/popular', { page });
            return {
                movies: data.results,
                totalPages: data.total_pages,
                currentPage: data.page,
                totalResults: data.total_results
            };
        } catch (error) {
            throw new Error('Error al obtener películas populares: ' + error.message);
        }
    }

    /**
     * Obtiene películas mejor valoradas
     * @param {number} page - Número de página
     * @returns {Promise<Object>} - Objeto con resultados y paginación
     */
    async getTopRatedMovies(page = 1) {
        try {
            const data = await this.fetchAPI('/movie/top_rated', { page });
            return {
                movies: data.results,
                totalPages: data.total_pages,
                currentPage: data.page,
                totalResults: data.total_results
            };
        } catch (error) {
            throw new Error('Error al obtener películas mejor valoradas: ' + error.message);
        }
    }

    /**
     * Obtiene películas próximas a estrenarse
     * @param {number} page - Número de página
     * @returns {Promise<Object>} - Objeto con resultados y paginación
     */
    async getUpcomingMovies(page = 1) {
        try {
            const data = await this.fetchAPI('/movie/upcoming', { page });
            return {
                movies: data.results,
                totalPages: data.total_pages,
                currentPage: data.page,
                totalResults: data.total_results
            };
        } catch (error) {
            throw new Error('Error al obtener películas próximas: ' + error.message);
        }
    }

    /**
     * Busca películas por término de búsqueda
     * @param {string} query - Término de búsqueda
     * @param {number} page - Número de página
     * @returns {Promise<Object>} - Objeto con resultados y paginación
     */
    async searchMovies(query, page = 1) {
        try {
            if (!query || query.trim() === '') {
                throw new Error('El término de búsqueda no puede estar vacío');
            }

            const data = await this.fetchAPI('/search/movie', { 
                query: query.trim(),
                page 
            });
            
            return {
                movies: data.results,
                totalPages: data.total_pages,
                currentPage: data.page,
                totalResults: data.total_results,
                query: query.trim()
            };
        } catch (error) {
            throw new Error('Error al buscar películas: ' + error.message);
        }
    }

    /**
     * Obtiene detalles de una película específica
     * @param {number} movieId - ID de la película
     * @returns {Promise<Object>} - Detalles completos de la película
     */
    async getMovieDetails(movieId) {
        try {
            const data = await this.fetchAPI(`/movie/${movieId}`);
            return data;
        } catch (error) {
            throw new Error('Error al obtener detalles de la película: ' + error.message);
        }
    }

    /**
     * Obtiene los géneros de películas disponibles
     * @returns {Promise<Array>} - Lista de géneros
     */
    async getGenres() {
        try {
            const data = await this.fetchAPI('/genre/movie/list');
            return data.genres;
        } catch (error) {
            throw new Error('Error al obtener géneros: ' + error.message);
        }
    }

    /**
     * Obtiene la URL completa de una imagen
     * @param {string} path - Ruta de la imagen
     * @param {string} size - Tamaño de la imagen (w500, w780, original, etc.)
     * @returns {string} - URL completa de la imagen
     */
    getImageURL(path, size = 'w500') {
        if (!path) {
            return null;
        }
        return `https://image.tmdb.org/t/p/${size}${path}`;
    }

    /**
     * Formatea la fecha de lanzamiento
     * @param {string} dateString - Fecha en formato ISO
     * @returns {string} - Fecha formateada
     */
    formatDate(dateString) {
        if (!dateString) return 'Fecha no disponible';
        
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    /**
     * Formatea el rating
     * @param {number} rating - Rating de la película
     * @returns {string} - Rating formateado
     */
    formatRating(rating) {
        if (!rating) return 'N/A';
        return rating.toFixed(1);
    }
}

export default TMDBModel;

