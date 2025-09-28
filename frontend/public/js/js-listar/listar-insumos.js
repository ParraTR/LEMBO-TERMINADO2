/**
 * Script para la gestión de listado de insumos
 * Este script maneja la carga, filtrado, ordenamiento y exportación de insumos
 */
document.addEventListener('DOMContentLoaded', () => {
    // Constantes para endpoints de API
    const API_BASE_URL = 'http://localhost:5500';
    
    // Estado de la aplicación
    const state = {
        insumos: [],
        insumosFiltrados: [],
        insumosSeleccionados: new Set(),
        filtroActual: null,
        ordenAscendente: true,
        busqueda: '',
        paginaActual: 1,
        elementosPorPagina: 12,
        totalPaginas: 1
    };

    // Referencias a elementos del DOM
    const app = document.querySelector('.app');
    const sidebar = document.querySelector('.sidebar');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const cardsContainer = document.getElementById('cards-container');
    const buscarInput = document.getElementById('buscar-input');
    const clearSearch = document.getElementById('clear-search');
    const btnSeleccionarTodos = document.getElementById('btn-seleccionar-todos');
    const btnDeseleccionarTodos = document.getElementById('btn-deseleccionar-todos');
    const filtroId = document.getElementById('filtro-id');
    const filtroNombre = document.getElementById('filtro-nombre');
    const filtroTipo = document.getElementById('filtro-tipo');
    const filtroProveedor = document.getElementById('filtro-proveedor');
    const filtroStock = document.getElementById('filtro-stock');
    const contadorSeleccionados = document.getElementById('contador-seleccionados');
    const cardTemplate = document.getElementById('card-template');
    const notificationsContainer = document.getElementById('notifications-container');
    const generarReporteContainer = document.getElementById("generar-reporte")

    // Inicializar la aplicación
    inicializarApp();

    /**
     * Inicializa la aplicación y carga los datos iniciales
     */
    function inicializarApp() {
        // Cargar insumos
        cargarInsumos();
        
        // Configurar event listeners
        configurarEventListeners();
    }

    /**
     * Configura todos los event listeners de la aplicación
     */
    function configurarEventListeners() {
        // Búsqueda
        buscarInput.addEventListener('input', filtrarInsumos);
        
        clearSearch.addEventListener('click', () => {
            buscarInput.value = '';
            filtrarInsumos();
        });
        
        // Selección
        btnSeleccionarTodos.addEventListener('click', seleccionarTodos);
        btnDeseleccionarTodos.addEventListener('click', deseleccionarTodos);
        
        // Filtros
        filtroId.addEventListener('click', () => ordenarInsumos('id_insumo'));
        filtroNombre.addEventListener('click', () => ordenarInsumos('nombre'));
        filtroTipo.addEventListener('click', () => ordenarInsumos('tipo'));
        filtroProveedor.addEventListener('click', () => ordenarInsumos('proveedor'));
        filtroStock.addEventListener('click', () => ordenarInsumos('stock_inicial'));
        
        // Toggle del sidebar
        sidebarToggle.addEventListener('click', () => {
            app.classList.toggle('app--sidebar-collapsed');
            sidebar.classList.toggle('sidebar--open');
        });
        
        // Paginación
        document.querySelectorAll('.pagination__button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const isPrev = e.currentTarget.classList.contains('pagination__button--prev');
                if (isPrev) {
                    cambiarPagina(state.paginaActual - 1);
                } else {
                    cambiarPagina(state.paginaActual + 1);
                }
            });
        });
    }

    /**
     * Carga los insumos desde el servidor
     */
    async function cargarInsumos() {
        try {
            const response = await fetch(`${API_BASE_URL}/insumo`);
            
            if (!response.ok) {
                throw new Error('Error al obtener insumos');
            }
            
            const data = await response.json();
            state.insumos = data.results;
            state.insumosFiltrados = [...data.results];
            
            calcularPaginacion();
            renderizarInsumos();
            
        } catch (error) {
            console.error('Error al cargar insumos:', error);
            mostrarNotificacion('Error', 'No se pudieron cargar los insumos. Intente nuevamente más tarde.', 'error');
            
            // Para desarrollo, usar datos de ejemplo si la API falla
            cargarDatosEjemplo();
        }
    }

    /**
     * Carga datos de ejemplo para desarrollo
     */
    function cargarDatosEjemplo() {
        const datosEjemplo = [
            {
                id_insumo: 1,
                nombre: "Fertilizante NPK Premium",
                descripcion: "Fertilizante completo con nitrógeno, fósforo y potasio para todo tipo de cultivos",
                tipo: "fertilizante",
                fecha_adquisicion: "2023-01-15",
                precio: 45.99,
                stock_inicial: 100,
                proveedor: "AgroQuímicos S.A.",
                contacto_proveedor: "contacto@agroquimicos.com",
                observaciones: "Almacenar en lugar fresco y seco",
                fecha_creacion: "2023-01-10T10:30:00"
            },
            {
                id_insumo: 2,
                nombre: "Semillas de Maíz Híbrido",
                descripcion: "Semillas de maíz de alto rendimiento resistentes a sequía",
                tipo: "semilla",
                fecha_adquisicion: "2023-02-20",
                precio: 89.50,
                stock_inicial: 50,
                proveedor: "SemillasPro",
                contacto_proveedor: "ventas@semillaspro.com",
                observaciones: "Conservar en ambiente controlado",
                fecha_creacion: "2023-02-15T14:45:00"
            },
            {
                id_insumo: 3,
                nombre: "Insecticida Orgánico",
                descripcion: "Insecticida de origen natural para control de plagas",
                tipo: "pesticida",
                fecha_adquisicion: "2023-03-10",
                precio: 32.75,
                stock_inicial: 75,
                proveedor: "EcoAgro",
                contacto_proveedor: "info@ecoagro.com",
                observaciones: "Producto certificado orgánico",
                fecha_creacion: "2023-03-05T09:15:00"
            },
            {
                id_insumo: 4,
                nombre: "Sustrato para Semilleros",
                descripcion: "Sustrato especial para germinación de semillas",
                tipo: "otro",
                fecha_adquisicion: "2023-04-05",
                precio: 18.25,
                stock_inicial: 120,
                proveedor: "Sustratos Naturales",
                contacto_proveedor: "ventas@sustratosnaturales.com",
                observaciones: "Mantener húmedo antes de usar",
                fecha_creacion: "2023-04-01T16:20:00"
            },
            {
                id_insumo: 5,
                nombre: "Fungicida Sistémico",
                descripcion: "Fungicida de amplio espectro para control preventivo y curativo",
                tipo: "pesticida",
                fecha_adquisicion: "2023-05-12",
                precio: 65.30,
                stock_inicial: 60,
                proveedor: "AgroQuímicos S.A.",
                contacto_proveedor: "contacto@agroquimicos.com",
                observaciones: "Usar equipo de protección al aplicar",
                fecha_creacion: "2023-05-10T11:30:00"
            },
            {
                id_insumo: 6,
                nombre: "Semillas de Tomate Cherry",
                descripcion: "Semillas de tomate cherry de alta productividad",
                tipo: "semilla",
                fecha_adquisicion: "2023-06-18",
                precio: 42.99,
                stock_inicial: 30,
                proveedor: "SemillasPro",
                contacto_proveedor: "ventas@semillaspro.com",
                observaciones: "Variedad resistente a virus",
                fecha_creacion: "2023-06-15T13:45:00"
            }
        ];
        
        state.insumos = datosEjemplo;
        state.insumosFiltrados = [...datosEjemplo];
        
        calcularPaginacion();
        renderizarInsumos();
    }

    /**
     * Calcula la paginación basada en los insumos filtrados
     */
    function calcularPaginacion() {
        state.totalPaginas = Math.ceil(state.insumosFiltrados.length / state.elementosPorPagina);
        if (state.paginaActual > state.totalPaginas) {
            state.paginaActual = Math.max(1, state.totalPaginas);
        }
        
        // Actualizar la información de paginación en la UI
        const paginationInfo = document.querySelector('.pagination__info');
        if (paginationInfo) {
            paginationInfo.textContent = `Página ${state.paginaActual} de ${state.totalPaginas}`;
        }
        
        // Habilitar/deshabilitar botones de paginación
        const prevBtn = document.querySelector('.pagination__button--prev');
        const nextBtn = document.querySelector('.pagination__button--next');
        
        if (prevBtn) {
            prevBtn.disabled = state.paginaActual <= 1;
        }
        
        if (nextBtn) {
            nextBtn.disabled = state.paginaActual >= state.totalPaginas;
        }
    }

    /**
     * Renderiza los insumos en la interfaz
     */
    function renderizarInsumos() {
        cardsContainer.innerHTML = '';
        
        if (state.insumosFiltrados.length === 0) {
            mostrarEstadoVacio();
            return;
        }

        // Obtener los insumos para la página actual
        const inicio = (state.paginaActual - 1) * state.elementosPorPagina;
        const fin = inicio + state.elementosPorPagina;
        const insumosPagina = state.insumosFiltrados.slice(inicio, fin);

        insumosPagina.forEach(insumo => {
            // Clonar el template
            const card = document.importNode(cardTemplate.content, true).querySelector('.insumo-card');
            
            // Añadir clase si el insumo está seleccionado
            if (state.insumosSeleccionados.has(insumo.id_insumo)) {
                card.classList.add('insumo-card--selected');
            }

            // Configurar el icono según el tipo de insumo
            const iconoElement = card.querySelector('.insumo-card__icon-img');
            switch (insumo.tipo) {
                case 'fertilizante':
                    iconoElement.className = 'fas fa-seedling insumo-card__icon-img insumo-card__icon-img--fertilizante';
                    break;
                case 'pesticida':
                    iconoElement.className = 'fas fa-bug-slash insumo-card__icon-img insumo-card__icon-img--pesticida';
                    break;
                case 'semilla':
                    iconoElement.className = 'fas fa-wheat insumo-card__icon-img insumo-card__icon-img--semilla';
                    break;
                default:
                    iconoElement.className = 'fas fa-box insumo-card__icon-img insumo-card__icon-img--otro';
            }

            // Llenar los datos de la tarjeta
            card.querySelector('.insumo-card__name').textContent = insumo.nombre;
            
            // Configurar el tipo
            const tipoElement = card.querySelector('.insumo-card__type');
            tipoElement.textContent = capitalizarPrimeraLetra(insumo.tipo);
            tipoElement.classList.add(`insumo-card__type--${insumo.tipo}`);
            
            // Configurar el precio
            const priceElement = card.querySelector('.insumo-card__price');
            priceElement.textContent = `$${insumo.precio}`;
            
            // Información adicional
            card.querySelector('.insumo-card__id').textContent = `ID: ${insumo.id_insumo}`;
            card.querySelector('.insumo-card__provider').textContent = `Proveedor: ${insumo.proveedor}`;
            card.querySelector('.insumo-card__stock').textContent = `Stock: ${insumo.stock_inicial} unidades`;
            
            // Formatear fecha
            const fechaAdquisicion = new Date(insumo.fecha_adquisicion);
            const fechaFormateada = fechaAdquisicion.toLocaleDateString('es-ES', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
            card.querySelector('.insumo-card__date').textContent = `Adquirido: ${fechaFormateada}`;
            
            // Configurar el checkbox
            const checkbox = card.querySelector('.checkbox__input');
            checkbox.dataset.id = insumo.id_insumo;
            checkbox.checked = state.insumosSeleccionados.has(insumo.id_insumo);
            
            // Configurar los botones de acción
            const btnEditar = card.querySelector('.btn-edit');
            btnEditar.dataset.id = insumo.id_insumo;
            
            cardsContainer.appendChild(card);
        });
        
        // Actualizar contador de seleccionados
        actualizarContadorSeleccionados();
        
        // Añadir event listeners a los elementos generados
        agregarEventListeners();
    }

    /**
     * Muestra un estado vacío cuando no hay insumos
     */
    function mostrarEstadoVacio() {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `
            <i class="fas fa-search empty-state__icon"></i>
            <h3 class="empty-state__title">No se encontraron insumos</h3>
            <p class="empty-state__message">No hay insumos que coincidan con tu búsqueda. Intenta con otros términos o criterios de filtrado.</p>
            <button class="button button--primary" id="btn-clear-filters">
                <i class="button__icon fas fa-times"></i>
                <span class="button__text">Limpiar filtros</span>
            </button>
        `;
        cardsContainer.appendChild(emptyState);
        
        // Agregar event listener al botón de limpiar filtros
        const btnClearFilters = document.getElementById('btn-clear-filters');
        if (btnClearFilters) {
            btnClearFilters.addEventListener('click', () => {
                buscarInput.value = '';
                state.busqueda = '';
                state.filtroActual = null;
                state.ordenAscendente = true;
                state.insumosFiltrados = [...state.insumos];
                
                // Resetear los botones de filtro
                document.querySelectorAll('.filter__button').forEach(btn => {
                    btn.classList.remove('filter__button--active', 'filter__button--asc', 'filter__button--desc');
                });
                
                calcularPaginacion();
                renderizarInsumos();
            });
        }
    }
    
    /**
     * Agrega event listeners a los elementos generados dinámicamente
     */
    function agregarEventListeners() {
        // Event listeners para checkboxes
        document.querySelectorAll('.checkbox__input').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const insumoId = parseInt(e.target.dataset.id);
                const card = e.target.closest('.insumo-card');
                
                if (e.target.checked) {
                    state.insumosSeleccionados.add(insumoId);
                    card.classList.add('insumo-card--selected');
                } else {
                    state.insumosSeleccionados.delete(insumoId);
                    card.classList.remove('insumo-card--selected');
                }
                
                actualizarContadorSeleccionados();
            });
        });
        
        // Event listeners para botones de editar
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const insumoId = e.target.closest('.btn-edit').dataset.id;
                window.location.href = `actualizar-insumos.html?id=${insumoId}`;
            });
        });
    }

    /**
     * Actualiza el contador de insumos seleccionados
     */
    function actualizarContadorSeleccionados() {
        contadorSeleccionados.textContent = state.insumosSeleccionados.size;
    }

    /**
     * Filtra los insumos según el texto de búsqueda
     */
    function filtrarInsumos() {
        state.busqueda = buscarInput.value.toLowerCase();
        
        state.insumosFiltrados = state.insumos.filter(insumo => {
            return (
                insumo.nombre.toLowerCase().includes(state.busqueda) ||
                insumo.tipo.toLowerCase().includes(state.busqueda) ||
                insumo.proveedor.toLowerCase().includes(state.busqueda) ||
                insumo.descripcion.toLowerCase().includes(state.busqueda) ||
                insumo.id_insumo.toString().includes(state.busqueda)
            );
        });
        
        // Resetear a la primera página
        state.paginaActual = 1;
        
        // Aplicar ordenamiento si existe
        if (state.filtroActual) {
            ordenarInsumos(state.filtroActual, false);
        } else {
            calcularPaginacion();
            renderizarInsumos();
        }
        
        // Mostrar/ocultar el botón de limpiar búsqueda
        if (state.busqueda) {
            clearSearch.style.opacity = '1';
        } else {
            clearSearch.style.opacity = '0';
        }
    }

    /**
     * Ordena los insumos según el criterio especificado
     * @param {string} criterio - Criterio de ordenamiento
     * @param {boolean} toggleOrden - Indica si se debe alternar el orden
     */
    function ordenarInsumos(criterio, toggleOrden = true) {
        // Actualizar botones de filtro
        document.querySelectorAll('.filter__button').forEach(btn => {
            btn.classList.remove('filter__button--active', 'filter__button--asc', 'filter__button--desc');
        });
        
        // Si es el mismo criterio y se debe alternar, invertir el orden
        if (state.filtroActual === criterio && toggleOrden) {
            state.ordenAscendente = !state.ordenAscendente;
        } else {
            state.filtroActual = criterio;
            if (toggleOrden) {
                state.ordenAscendente = true;
            }
        }
        
        // Actualizar el botón activo
        let botonActivo;
        switch (criterio) {
            case 'id_insumo':
                botonActivo = filtroId;
                break;
            case 'nombre':
                botonActivo = filtroNombre;
                break;
            case 'tipo':
                botonActivo = filtroTipo;
                break;
            case 'proveedor':
                botonActivo = filtroProveedor;
                break;
            case 'stock_inicial':
                botonActivo = filtroStock;
                break;
        }
        
        if (botonActivo) {
            botonActivo.classList.add('filter__button--active');
            botonActivo.classList.add(state.ordenAscendente ? 'filter__button--asc' : 'filter__button--desc');
        }
        
        // Ordenar los insumos
        state.insumosFiltrados.sort((a, b) => {
            let valorA, valorB;
            
            switch (criterio) {
                case 'id_insumo':
                    valorA = a.id_insumo;
                    valorB = b.id_insumo;
                    break;
                case 'nombre':
                    valorA = a.nombre.toLowerCase();
                    valorB = b.nombre.toLowerCase();
                    break;
                case 'tipo':
                    valorA = a.tipo.toLowerCase();
                    valorB = b.tipo.toLowerCase();
                    break;
                case 'proveedor':
                    valorA = a.proveedor.toLowerCase();
                    valorB = b.proveedor.toLowerCase();
                    break;
                case 'stock_inicial':
                    valorA = a.stock_inicial;
                    valorB = b.stock_inicial;
                    break;
                default:
                    valorA = a.id_insumo;
                    valorB = b.id_insumo;
            }
            
            if (typeof valorA === 'string' && typeof valorB === 'string') {
                return state.ordenAscendente 
                    ? valorA.localeCompare(valorB) 
                    : valorB.localeCompare(valorA);
            } else {
                return state.ordenAscendente 
                    ? valorA - valorB 
                    : valorB - valorA;
            }
        });
        
        calcularPaginacion();
        renderizarInsumos();
    }

    /**
     * Selecciona todos los insumos filtrados
     */
    function seleccionarTodos() {
        state.insumosFiltrados.forEach(insumo => {
            state.insumosSeleccionados.add(insumo.id_insumo);
        });
        renderizarInsumos();
        mostrarNotificacion('Insumos seleccionados', 'Todos los insumos han sido seleccionados', 'success');
    }

    /**
     * Deselecciona todos los insumos
     */
    function deseleccionarTodos() {
        state.insumosSeleccionados.clear();
        renderizarInsumos();
        mostrarNotificacion('Selección limpiada', 'Se ha limpiado la selección de insumos', 'info');
    }

    /**
     * Cambia a la página especificada
     * @param {number} pagina - Número de página
     */
    function cambiarPagina(pagina) {
        if (pagina < 1 || pagina > state.totalPaginas) return;
        
        state.paginaActual = pagina;
        calcularPaginacion();
        renderizarInsumos();
    }

    /**
     * Muestra una notificación al usuario
     * @param {string} titulo - Título de la notificación
     * @param {string} mensaje - Mensaje de la notificación
     * @param {string} tipo - Tipo de notificación (success, error, warning, info)
     */
    function mostrarNotificacion(titulo, mensaje, tipo = 'info') {
        const notificacion = document.createElement('div');
        notificacion.className = `notification notification--${tipo}`;
        
        let iconClass = 'fa-info-circle';
        if (tipo === 'success') iconClass = 'fa-check-circle';
        if (tipo === 'error') iconClass = 'fa-exclamation-circle';
        if (tipo === 'warning') iconClass = 'fa-exclamation-triangle';
        
        notificacion.innerHTML = `
            <i class="notification__icon fas ${iconClass}"></i>
            <div class="notification__content">
                <h4 class="notification__title">${titulo}</h4>
                <p class="notification__message">${mensaje}</p>
            </div>
            <button class="notification__close">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        notificationsContainer.appendChild(notificacion);
        
        // Agregar event listener para cerrar la notificación
        const closeBtn = notificacion.querySelector('.notification__close');
        closeBtn.addEventListener('click', () => {
            cerrarNotificacion(notificacion);
        });
        
        // Auto cerrar después de 5 segundos
        setTimeout(() => {
            cerrarNotificacion(notificacion);
        }, 5000);
    }
    
    /**
     * Cierra una notificación con animación
     * @param {HTMLElement} notificacion - El elemento de notificación a cerrar
     */
    function cerrarNotificacion(notificacion) {
        notificacion.classList.add('notification--fadeOut');
        setTimeout(() => {
            notificacion.remove();
        }, 300);
    }

    /**
     * Capitaliza la primera letra de una cadena
     * @param {string} texto - Texto a capitalizar
     * @returns {string} - Texto con la primera letra en mayúscula
     */
    function capitalizarPrimeraLetra(texto) {
        if (!texto) return '';
        return texto.charAt(0).toUpperCase() + texto.slice(1);
    }

    generarReporteContainer.addEventListener("click", () => {
        const headers = state.insumos.length > 0 ? Object.keys(state.insumos[0]) : [];

        const data = [headers];

        state.insumos.forEach((insumo) => {
            data.push(Object.values(insumo));
        });

        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.aoa_to_sheet(data);

        XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte de Insumos");

        XLSX.writeFile(workbook, "reporte_insumos.xlsx");
    });

    
});