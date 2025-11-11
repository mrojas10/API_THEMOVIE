/**
 * Vista - Maneja la actualización del DOM y la presentación de datos
 */

class MovieView {
    constructor() {
        this.moviesContainer = document.getElementById('movies-container');
        this.sectionTitle = document.getElementById('section-title');
        this.loading = document.getElementById('loading');
        this.errorMessage = document.getElementById('error-message');
        this.contentSection = document.getElementById('content-section');
        this.pagination = document.getElementById('pagination');
        this.pageInfo = document.getElementById('page-info');
        this.prevPageBtn = document.getElementById('prev-page');
        this.nextPageBtn = document.getElementById('next-page');
        this.searchInput = document.getElementById('search-input');
        this.clearSearchBtn = document.getElementById('clear-search');
        this.modal = document.getElementById('movie-modal');
        this.modalBody = document.getElementById('modal-body');
        this.closeModalBtn = document.querySelector('.close-modal');
    }

    /**
     * Muestra el indicador de carga
     */
    showLoading() {
        this.loading.style.display = 'block';
        this.contentSection.style.display = 'none';
        this.pagination.style.display = 'none';
        this.hideError();
    }

    /**
     * Oculta el indicador de carga
     */
    hideLoading() {
        this.loading.style.display = 'none';
        this.contentSection.style.display = 'block';
    }

    /**
     * Muestra un mensaje de error
     * @param {string} message - Mensaje de error
     */
    showError(message) {
        this.errorMessage.textContent = message;
        this.errorMessage.style.display = 'block';
        this.contentSection.style.display = 'none';
        this.pagination.style.display = 'none';
    }

    /**
     * Oculta el mensaje de error
     */
    hideError() {
        this.errorMessage.style.display = 'none';
    }

    /**
     * Actualiza el título de la sección
     * @param {string} title - Título de la sección
     */
    updateSectionTitle(title) {
        this.sectionTitle.textContent = title;
    }

    /**
     * Renderiza las películas en el contenedor
     * @param {Array} movies - Array de películas
     * @param {Function} onMovieClick - Callback cuando se hace clic en una película
     */
    renderMovies(movies, onMovieClick) {
        this.moviesContainer.innerHTML = '';

        if (!movies || movies.length === 0) {
            this.moviesContainer.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-secondary);">
                    <p style="font-size: 1.2rem;">No se encontraron películas</p>
                </div>
            `;
            return;
        }

        movies.forEach(movie => {
            const movieCard = this.createMovieCard(movie);
            movieCard.addEventListener('click', () => onMovieClick(movie.id));
            this.moviesContainer.appendChild(movieCard);
        });
    }

    /**
     * Crea una tarjeta de película
     * @param {Object} movie - Objeto de película
     * @returns {HTMLElement} - Elemento de tarjeta
     */
    createMovieCard(movie) {
        const card = document.createElement('div');
        card.className = 'movie-card';

        const posterPath = movie.poster_path 
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : null;

        const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
        const releaseDate = movie.release_date 
            ? new Date(movie.release_date).getFullYear() 
            : 'N/A';

        card.innerHTML = `
            ${posterPath 
                ? `<img src="${posterPath}" alt="${movie.title}" class="movie-poster" loading="lazy">`
                : `<div class="movie-poster-placeholder">🎬</div>`
            }
            <div class="movie-info">
                <h3 class="movie-title">${this.escapeHtml(movie.title)}</h3>
                <div class="movie-details">
                    <span>📅 ${releaseDate}</span>
                    <div class="movie-rating">
                        ⭐ <span>${rating}</span>
                    </div>
                </div>
            </div>
        `;

        return card;
    }

    /**
     * Actualiza la paginación
     * @param {number} currentPage - Página actual
     * @param {number} totalPages - Total de páginas
     * @param {Function} onPrevPage - Callback para página anterior
     * @param {Function} onNextPage - Callback para página siguiente
     */
    updatePagination(currentPage, totalPages, onPrevPage, onNextPage) {
        if (totalPages <= 1) {
            this.pagination.style.display = 'none';
            return;
        }

        this.pagination.style.display = 'flex';
        this.pageInfo.textContent = `Página ${currentPage} de ${totalPages}`;
        
        this.prevPageBtn.disabled = currentPage === 1;
        this.nextPageBtn.disabled = currentPage === totalPages;

        // Remover listeners anteriores
        const newPrevBtn = this.prevPageBtn.cloneNode(true);
        const newNextBtn = this.nextPageBtn.cloneNode(true);
        this.prevPageBtn.parentNode.replaceChild(newPrevBtn, this.prevPageBtn);
        this.nextPageBtn.parentNode.replaceChild(newNextBtn, this.nextPageBtn);
        
        this.prevPageBtn = newPrevBtn;
        this.nextPageBtn = newNextBtn;

        this.prevPageBtn.addEventListener('click', onPrevPage);
        this.nextPageBtn.addEventListener('click', onNextPage);
    }

    /**
     * Muestra el modal con detalles de la película
     * @param {Object} movieDetails - Detalles completos de la película
     */
    showMovieModal(movieDetails) {
        const posterPath = movieDetails.poster_path 
            ? `https://image.tmdb.org/t/p/w780${movieDetails.poster_path}`
            : null;

        const rating = movieDetails.vote_average ? movieDetails.vote_average.toFixed(1) : 'N/A';
        const releaseDate = this.formatDate(movieDetails.release_date);
        const runtime = movieDetails.runtime ? `${movieDetails.runtime} min` : 'N/A';
        const budget = movieDetails.budget ? this.formatCurrency(movieDetails.budget) : 'N/A';
        const revenue = movieDetails.revenue ? this.formatCurrency(movieDetails.revenue) : 'N/A';

        const genres = movieDetails.genres 
            ? movieDetails.genres.map(genre => `<span class="genre-tag">${this.escapeHtml(genre.name)}</span>`).join('')
            : '';

        this.modalBody.innerHTML = `
            <div class="modal-header">
                ${posterPath 
                    ? `<img src="${posterPath}" alt="${movieDetails.title}" class="modal-poster">`
                    : `<div class="modal-poster" style="background: linear-gradient(135deg, var(--bg-secondary), var(--bg-primary)); display: flex; align-items: center; justify-content: center; color: var(--text-secondary); font-size: 4rem;">🎬</div>`
                }
                <div class="modal-info">
                    <h2 class="modal-title">${this.escapeHtml(movieDetails.title)}</h2>
                    <div class="modal-meta">
                        <span>⭐ ${rating}/10</span>
                        <span>📅 ${releaseDate}</span>
                        <span>⏱️ ${runtime}</span>
                    </div>
                    ${movieDetails.overview 
                        ? `<p class="modal-overview">${this.escapeHtml(movieDetails.overview)}</p>`
                        : '<p class="modal-overview">Sin descripción disponible.</p>'
                    }
                    ${genres ? `<div class="modal-genres">${genres}</div>` : ''}
                    ${movieDetails.budget || movieDetails.revenue 
                        ? `<div style="margin-top: 20px; color: var(--text-secondary);">
                            <p><strong>Presupuesto:</strong> ${budget}</p>
                            <p><strong>Recaudación:</strong> ${revenue}</p>
                           </div>`
                        : ''
                    }
                </div>
            </div>
        `;

        this.modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    /**
     * Oculta el modal
     */
    hideMovieModal() {
        this.modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    /**
     * Muestra el botón de limpiar búsqueda
     */
    showClearSearch() {
        this.clearSearchBtn.style.display = 'block';
    }

    /**
     * Oculta el botón de limpiar búsqueda
     */
    hideClearSearch() {
        this.clearSearchBtn.style.display = 'none';
    }

    /**
     * Limpia el input de búsqueda
     */
    clearSearchInput() {
        this.searchInput.value = '';
    }

    /**
     * Obtiene el valor del input de búsqueda
     * @returns {string} - Valor del input
     */
    getSearchInput() {
        return this.searchInput.value;
    }

    /**
     * Formatea una fecha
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
     * Formatea una cantidad de dinero
     * @param {number} amount - Cantidad
     * @returns {string} - Cantidad formateada
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('es-ES', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0
        }).format(amount);
    }

    /**
     * Escapa HTML para prevenir XSS
     * @param {string} text - Texto a escapar
     * @returns {string} - Texto escapado
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Actualiza el estado activo de los botones de navegación
     * @param {string} activeSection - Sección activa
     */
    updateActiveNavButton(activeSection) {
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            if (btn.dataset.section === activeSection) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }
}

export default MovieView;

