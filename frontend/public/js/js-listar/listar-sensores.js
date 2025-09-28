/**
 * Script para la gestión de listado de sensores
 * Este script maneja la carga, filtrado, ordenamiento y exportación de sensores
 */
document.addEventListener('DOMContentLoaded', () => {
    // Constantes para endpoints de API
    const API_BASE_URL = 'http://localhost:5500';
    
    // Estado de la aplicación
    const state = {
        sensores: [],
        sensoresFiltrados: [],
        sensoresSeleccionados: new Set(),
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
    const btnExportar = document.getElementById('btn-exportar');
    const filtroId = document.getElementById('filtro-id');
    const filtroNombre = document.getElementById('filtro-nombre');
    const filtroTipo = document.getElementById('filtro-tipo');
    const filtroUbicacion = document.getElementById('filtro-ubicacion');
    const filtroEstado = document.getElementById('filtro-estado');
    const contadorSeleccionados = document.getElementById('contador-seleccionados');
    const cardTemplate = document.getElementById('card-template');
    const notificationsContainer = document.getElementById('notifications-container');
    const generarReporteContainer = document.getElementById("generar-reporte");

    // Inicializar la aplicación
    inicializarApp();

    /**
     * Inicializa la aplicación y carga los datos iniciales
     */
    function inicializarApp() {
        // Cargar sensores
        cargarSensores();
        
        // Configurar event listeners
        configurarEventListeners();
    }

    /**
     * Configura todos los event listeners de la aplicación
     */
    function configurarEventListeners() {
        // Búsqueda
        buscarInput.addEventListener('input', filtrarSensores);

        generarReporteContainer.addEventListener("click", exportarSensoresExcel);
        
        clearSearch.addEventListener('click', () => {
            buscarInput.value = '';
            filtrarSensores();
        });
        
        // Selección
        btnSeleccionarTodos.addEventListener('click', seleccionarTodos);
        btnDeseleccionarTodos.addEventListener('click', deseleccionarTodos);
        
        // Exportación
        btnExportar.addEventListener('click', exportarSensores);
        
        // Filtros
        filtroId.addEventListener('click', () => ordenarSensores('id'));
        filtroNombre.addEventListener('click', () => ordenarSensores('nombre'));
        filtroTipo.addEventListener('click', () => ordenarSensores('tipo'));
        filtroUbicacion.addEventListener('click', () => ordenarSensores('ubicacion'));
        filtroEstado.addEventListener('click', () => ordenarSensores('estado_conexion'));
        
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
     * Carga los sensores desde el servidor
     */
    async function cargarSensores() {
        try {
            const response = await fetch(`${API_BASE_URL}/sensores`);
            console.log(response)
            if (!response.ok) {
                throw new Error('Error al obtener sensores');
            }
            
            const data = await response.json();
            state.sensores = data.results;
            state.sensoresFiltrados = [...data.results];
            
            calcularPaginacion();
            renderizarSensores();
            
        } catch (error) {
            console.error('Error al cargar sensores:', error);
            mostrarNotificacion('Error', 'No se pudieron cargar los sensores. Intente nuevamente más tarde.', 'error');
            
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
                id: 1,
                nombre: "Sensor de Temperatura Sala Principal",
                id_sensor: "TEMP-001",
                estado_conexion: "conectado",
                descripcion: "Sensor de temperatura para monitoreo ambiental en la sala principal",
                fecha_instalacion: "2023-01-15",
                imagen: null,
                ubicacion: "Sala Principal",
                tipo: "temperatura",
                rango_operacion: "-10°C a 50°C",
                precision_sensor: "±0.5°C",
                fecha_creacion: "2023-01-10T10:30:00"
            },
            {
                id: 2,
                nombre: "Sensor de Humedad Invernadero",
                id_sensor: "HUM-002",
                estado_conexion: "conectado",
                descripcion: "Sensor de humedad para control de condiciones en el invernadero",
                fecha_instalacion: "2023-02-20",
                imagen: null,
                ubicacion: "Invernadero",
                tipo: "humedad",
                rango_operacion: "0% a 100%",
                precision_sensor: "±2%",
                fecha_creacion: "2023-02-15T14:45:00"
            },
            {
                id: 3,
                nombre: "Sensor de Presión Caldera",
                id_sensor: "PRES-003",
                estado_conexion: "desconectado",
                descripcion: "Sensor de presión para monitoreo de la caldera principal",
                fecha_instalacion: "2023-03-10",
                imagen: null,
                ubicacion: "Sala de Calderas",
                tipo: "presion",
                rango_operacion: "0 a 10 bar",
                precision_sensor: "±0.1 bar",
                fecha_creacion: "2023-03-05T09:15:00"
            },
            {
                id: 4,
                nombre: "Sensor de Luz Exterior",
                id_sensor: "LUZ-004",
                estado_conexion: "conectado",
                descripcion: "Sensor de luz para control de iluminación exterior",
                fecha_instalacion: "2023-04-05",
                imagen: null,
                ubicacion: "Jardín",
                tipo: "luz",
                rango_operacion: "0 a 100000 lux",
                precision_sensor: "±100 lux",
                fecha_creacion: "2023-04-01T16:20:00"
            },
            {
                id: 5,
                nombre: "Sensor de Temperatura Refrigeración",
                id_sensor: "TEMP-005",
                estado_conexion: "conectado",
                descripcion: "Sensor de temperatura para control de sistema de refrigeración",
                fecha_instalacion: "2023-05-12",
                imagen: null,
                ubicacion: "Cuarto Frío",
                tipo: "temperatura",
                rango_operacion: "-30°C a 10°C",
                precision_sensor: "±0.2°C",
                fecha_creacion: "2023-05-10T11:30:00"
            },
            {
                id: 6,
                nombre: "Sensor de Humedad Laboratorio",
                id_sensor: "HUM-006",
                estado_conexion: "mantenimiento",
                descripcion: "Sensor de humedad para control de condiciones en el laboratorio",
                fecha_instalacion: "2023-06-18",
                imagen: null,
                ubicacion: "Laboratorio",
                tipo: "humedad",
                rango_operacion: "10% a 90%",
                precision_sensor: "±1%",
                fecha_creacion: "2023-06-15T13:45:00"
            }
        ];
        
        state.sensores = datosEjemplo;
        state.sensoresFiltrados = [...datosEjemplo];
        
        calcularPaginacion();
        renderizarSensores();
    }

    /**
     * Calcula la paginación basada en los sensores filtrados
     */
    function calcularPaginacion() {
        state.totalPaginas = Math.ceil(state.sensoresFiltrados.length / state.elementosPorPagina);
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
     * Renderiza los sensores en la interfaz
     */
    function renderizarSensores() {
        cardsContainer.innerHTML = '';
        
        if (state.sensoresFiltrados.length === 0) {
            mostrarEstadoVacio();
            return;
        }

        // Obtener los sensores para la página actual
        const inicio = (state.paginaActual - 1) * state.elementosPorPagina;
        const fin = inicio + state.elementosPorPagina;
        const sensoresPagina = state.sensoresFiltrados.slice(inicio, fin);

        sensoresPagina.forEach(sensor => {
            // Clonar el template
            const card = document.importNode(cardTemplate.content, true).querySelector('.sensor-card');
            
            // Añadir clase si el sensor está seleccionado
            if (state.sensoresSeleccionados.has(sensor.id)) {
                card.classList.add('sensor-card--selected');
            }

            // Configurar el icono según el tipo de sensor
            const iconoElement = card.querySelector('.sensor-card__icon-img');
            switch (sensor.tipo) {
                case 'temperatura':
                    iconoElement.className = 'fas fa-thermometer-half sensor-card__icon-img sensor-card__icon-img--temperatura';
                    break;
                case 'humedad':
                    iconoElement.className = 'fas fa-tint sensor-card__icon-img sensor-card__icon-img--humedad';
                    break;
                case 'presion':
                    iconoElement.className = 'fas fa-compress-alt sensor-card__icon-img sensor-card__icon-img--presion';
                    break;
                case 'luz':
                    iconoElement.className = 'fas fa-sun sensor-card__icon-img sensor-card__icon-img--luz';
                    break;
                default:
                    iconoElement.className = 'fas fa-microchip sensor-card__icon-img';
            }

            // Llenar los datos de la tarjeta
            card.querySelector('.sensor-card__name').textContent = sensor.nombre;
            
            // Configurar el tipo
            const tipoElement = card.querySelector('.sensor-card__type');
            tipoElement.textContent = capitalizarPrimeraLetra(sensor.tipo);
            tipoElement.classList.add(`sensor-card__type--${sensor.tipo}`);
            
            // Configurar el estado
            const statusElement = card.querySelector('.sensor-card__status');
            statusElement.textContent = capitalizarPrimeraLetra(sensor.estado_conexion);
            statusElement.classList.add(`sensor-card__status--${sensor.estado_conexion}`);
            
            // Información adicional
            card.querySelector('.sensor-card__id').textContent = `ID: ${sensor.id_sensor}`;
            card.querySelector('.sensor-card__location').textContent = `Ubicación: ${sensor.ubicacion}`;
            
            // Formatear fecha
            const fechaInstalacion = new Date(sensor.fecha_instalacion);
            const fechaFormateada = fechaInstalacion.toLocaleDateString('es-ES', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
            card.querySelector('.sensor-card__date').textContent = `Instalado: ${fechaFormateada}`;
            
            // Configurar el checkbox
            const checkbox = card.querySelector('.checkbox__input');
            checkbox.dataset.id = sensor.id_sensor;
            checkbox.checked = state.sensoresSeleccionados.has(sensor.id);
            
            // Configurar los botones de acción
            const btnEditar = card.querySelector('.btn-edit');
            btnEditar.dataset.id = sensor.id_sensor;
            

            // Configurar los items del dropdown
            const dropdownItems = card.querySelectorAll('.dropdown__item');
            dropdownItems.forEach(item => {
                item.dataset.id = sensor.id_sensor;
            });
            
            cardsContainer.appendChild(card);
        });
        
        // Actualizar contador de seleccionados
        actualizarContadorSeleccionados();
        
        // Añadir event listeners a los elementos generados
        agregarEventListeners();
    }

    /**
     * Muestra un estado vacío cuando no hay sensores
     */
    function mostrarEstadoVacio() {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `
            <i class="fas fa-search empty-state__icon"></i>
            <h3 class="empty-state__title">No se encontraron sensores</h3>
            <p class="empty-state__message">No hay sensores que coincidan con tu búsqueda. Intenta con otros términos o criterios de filtrado.</p>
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
                state.sensoresFiltrados = [...state.sensores];
                
                // Resetear los botones de filtro
                document.querySelectorAll('.filter__button').forEach(btn => {
                    btn.classList.remove('filter__button--active', 'filter__button--asc', 'filter__button--desc');
                });
                
                calcularPaginacion();
                renderizarSensores();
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
                const sensorId = parseInt(e.target.dataset.id);
                const card = e.target.closest('.sensor-card');
                
                if (e.target.checked) {
                    state.sensoresSeleccionados.add(sensorId);
                    card.classList.add('sensor-card--selected');
                } else {
                    state.sensoresSeleccionados.delete(sensorId);
                    card.classList.remove('sensor-card--selected');
                }
                
                actualizarContadorSeleccionados();
            });
        });
        
        // Event listeners para botones de editar
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const sensorId = e.target.closest('.btn-edit').dataset.id;
                window.location.href = `actualizar-sensor.html?id=${sensorId}`;
            });
        });
        
        // Event listeners para botones de ver
       
        
        // Event listeners para items del dropdown
        document.querySelectorAll('.dropdown__item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const sensorId = e.target.dataset.id;
                const action = e.target.textContent.trim().toLowerCase();
                
                if (action === 'editar') {
                    window.location.href = `actualizar-sensor.html?id=${sensorId}`;
                } else if (action === 'ver detalles') {
                    window.location.href = `detalle-sensor.html?id=${sensorId}`;
                } else if (action === 'ver historial') {
                    window.location.href = `historial-sensor.html?id=${sensorId}`;
                } else if (action === 'desactivar') {
                    desactivarSensor(sensorId);
                }
            });
        });
    }

    /**
     * Actualiza el contador de sensores seleccionados
     */
    function actualizarContadorSeleccionados() {
        contadorSeleccionados.textContent = state.sensoresSeleccionados.size;
    }

    /**
     * Filtra los sensores según el texto de búsqueda
     */
    function filtrarSensores() {
        state.busqueda = buscarInput.value.toLowerCase();
        
        state.sensoresFiltrados = state.sensores.filter(sensor => {
            return (
                sensor.nombre.toLowerCase().includes(state.busqueda) ||
                sensor.id_sensor.toLowerCase().includes(state.busqueda) ||
                sensor.tipo.toLowerCase().includes(state.busqueda) ||
                sensor.ubicacion.toLowerCase().includes(state.busqueda) ||
                sensor.estado_conexion.toLowerCase().includes(state.busqueda)
            );
        });
        
        // Resetear a la primera página
        state.paginaActual = 1;
        
        // Aplicar ordenamiento si existe
        if (state.filtroActual) {
            ordenarSensores(state.filtroActual, false);
        } else {
            calcularPaginacion();
            renderizarSensores();
        }
        
        // Mostrar/ocultar el botón de limpiar búsqueda
        if (state.busqueda) {
            clearSearch.style.opacity = '1';
        } else {
            clearSearch.style.opacity = '0';
        }
    }

    /**
     * Ordena los sensores según el criterio especificado
     * @param {string} criterio - Criterio de ordenamiento
     * @param {boolean} toggleOrden - Indica si se debe alternar el orden
     */
    function ordenarSensores(criterio, toggleOrden = true) {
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
            case 'id':
                botonActivo = filtroId;
                break;
            case 'nombre':
                botonActivo = filtroNombre;
                break;
            case 'tipo':
                botonActivo = filtroTipo;
                break;
            case 'ubicacion':
                botonActivo = filtroUbicacion;
                break;
            case 'estado_conexion':
                botonActivo = filtroEstado;
                break;
        }
        
        if (botonActivo) {
            botonActivo.classList.add('filter__button--active');
            botonActivo.classList.add(state.ordenAscendente ? 'filter__button--asc' : 'filter__button--desc');
        }
        
        // Ordenar los sensores
        state.sensoresFiltrados.sort((a, b) => {
            let valorA, valorB;
            
            switch (criterio) {
                case 'id':
                    valorA = a.id;
                    valorB = b.id;
                    break;
                case 'nombre':
                    valorA = a.nombre.toLowerCase();
                    valorB = b.nombre.toLowerCase();
                    break;
                case 'tipo':
                    valorA = a.tipo.toLowerCase();
                    valorB = b.tipo.toLowerCase();
                    break;
                case 'ubicacion':
                    valorA = a.ubicacion.toLowerCase();
                    valorB = b.ubicacion.toLowerCase();
                    break;
                case 'estado_conexion':
                    valorA = a.estado_conexion.toLowerCase();
                    valorB = b.estado_conexion.toLowerCase();
                    break;
                default:
                    valorA = a.id;
                    valorB = b.id;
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
        renderizarSensores();
    }

    /**
     * Selecciona todos los sensores filtrados
     */
    function seleccionarTodos() {
        state.sensoresFiltrados.forEach(sensor => {
            state.sensoresSeleccionados.add(sensor.id_sensor);
        });
        renderizarSensores();
        mostrarNotificacion('Sensores seleccionados', 'Todos los sensores han sido seleccionados', 'success');
    }

    /**
     * Deselecciona todos los sensores
     */
    function deseleccionarTodos() {
        state.sensoresSeleccionados.clear();
        renderizarSensores();
        mostrarNotificacion('Selección limpiada', 'Se ha limpiado la selección de sensores', 'info');
    }

    /**
     * Exporta los sensores seleccionados a CSV
     */
    async function exportarSensores() {
        if (state.sensoresSeleccionados.size === 0) {
            mostrarNotificacion('No hay selección', 'Seleccione al menos un sensor para exportar', 'warning');
            return;
        }

        try {
            // Obtener los sensores seleccionados
            const sensoresExportar = state.sensores.filter(sensor => 
                state.sensoresSeleccionados.has(sensor.id_sensor)
            );

            // Crear CSV
            let csv = 'ID,Nombre,ID Sensor,Estado,Tipo,Ubicación,Fecha Instalación,Rango Operación,Precisión\n';
            
            sensoresExportar.forEach(sensor => {
                csv += `${sensor.id},"${sensor.nombre}",${sensor.id_sensor},${sensor.estado_conexion},${sensor.tipo},"${sensor.ubicacion}",${sensor.fecha_instalacion},"${sensor.rango_operacion || ''}","${sensor.precision_sensor || ''}"\n`;
            });

            // Crear blob y descargar
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.setAttribute('hidden', '');
            a.setAttribute('href', url);
            a.setAttribute('download', 'sensores_exportados.csv');
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            mostrarNotificacion('Exportación exitosa', `${sensoresExportar.length} sensores exportados correctamente`, 'success');
        } catch (error) {
            console.error('Error al exportar sensores:', error);
            mostrarNotificacion('Error', 'No se pudieron exportar los sensores', 'error');
        }
    }

    /**
     * Desactiva un sensor
     * @param {number} sensorId - ID del sensor a desactivar
     */
    async function desactivarSensor(sensorId) {
        try {
            const response = await fetch(`${API_BASE_URL}/sensores/${sensorId}/desactivar`, {
                method: 'PUT'
            });
            
            if (!response.ok) {
                throw new Error('Error al desactivar el sensor');
            }
            
            // Actualizar el estado del sensor en la lista local
            const sensorIndex = state.sensores.findIndex(s => s.id == sensorId);
            if (sensorIndex !== -1) {
                state.sensores[sensorIndex].estado_conexion = 'desconectado';
                
                // Actualizar también en la lista filtrada si existe
                const filtradoIndex = state.sensoresFiltrados.findIndex(s => s.id == sensorId);
                if (filtradoIndex !== -1) {
                    state.sensoresFiltrados[filtradoIndex].estado_conexion = 'desconectado';
                }
            }
            
            renderizarSensores();
            mostrarNotificacion('Sensor desactivado', 'El sensor ha sido desactivado correctamente', 'success');
            
        } catch (error) {
            console.error('Error al desactivar sensor:', error);
            mostrarNotificacion('Error', 'No se pudo desactivar el sensor', 'error');
        }
    }

    /**
     * Cambia a la página especificada
     * @param {number} pagina - Número de página
     */
    function cambiarPagina(pagina) {
        if (pagina < 1 || pagina > state.totalPaginas) return;
        
        state.paginaActual = pagina;
        calcularPaginacion();
        renderizarSensores();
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

    function exportarSensoresExcel() {
        const headers = state.sensores.length > 0 ? Object.keys(state.sensores[0]) : [];
    
        const data = [headers];
    
        state.sensores.forEach((sensor) => {
            data.push(Object.values(sensor));
        });
    
        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.aoa_to_sheet(data);
    
        XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte de Sensores");
    
        XLSX.writeFile(workbook, "reporte_sensores.xlsx");
    }
});