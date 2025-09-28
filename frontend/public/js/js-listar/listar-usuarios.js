document.addEventListener('DOMContentLoaded', () => {
    // Estado de la aplicación
    const state = {
        usuarios: [],
        usuariosFiltrados: [],
        usuariosSeleccionados: new Set(),
        filtroActual: null,
        ordenAscendente: true,
        busqueda: '',
        paginaActual: 1,
        elementosPorPagina: 10,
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
    const filtroRol = document.getElementById('filtro-rol');
    const contadorSeleccionados = document.getElementById('contador-seleccionados');
    const cardTemplate = document.getElementById('card-template');
    const notificationsContainer = document.getElementById('notifications-container');
    

    // Función para obtener usuarios del backend
    async function obtenerUsuarios() {
        try {
            const response = await fetch('http://localhost:5500/usuario');
            if (!response.ok) {
                throw new Error('Error al obtener usuarios');
            }
            const data = await response.json();
            state.usuarios = data.results;
            state.usuariosFiltrados = [...data.results];
            calcularPaginacion();
            renderizarUsuarios();
        } catch (error) {
            console.error('Error:', error);
            mostrarNotificacion('Error al cargar usuarios', 'No se pudieron cargar los usuarios. Intente nuevamente más tarde.', 'error');
            
            // Para desarrollo, usar datos de ejemplo
            const datosEjemplo = [
                {
                    id_usuario: 1,
                    rol: 'Administrador',
                    tipo_documento: 'cedula de ciudadanía',
                    numero_documento: '1234567890',
                    nombre: 'Admin Principal',
                    email: 'admin@ejemplo.com',
                    numero_telefonico: '3001234567',
                    estado: 'habilitado'
                },
                {
                    id_usuario: 2,
                    rol: 'personal de apoyo',
                    tipo_documento: 'cedula de ciudadanía',
                    numero_documento: '0987654321',
                    nombre: 'Personal Apoyo',
                    email: 'apoyo@ejemplo.com',
                    numero_telefonico: '3109876543',
                    estado: 'habilitado'
                },
                {
                    id_usuario: 3,
                    rol: 'visitante',
                    tipo_documento: 'cedula de extranjería',
                    numero_documento: '5678901234',
                    nombre: 'Visitante Ejemplo',
                    email: 'visitante@ejemplo.com',
                    numero_telefonico: '3205678901',
                    estado: 'deshabilitado'
                },
                {
                    id_usuario: 4,
                    rol: 'Administrador',
                    tipo_documento: 'cedula de ciudadanía',
                    numero_documento: '2345678901',
                    nombre: 'Admin Secundario',
                    email: 'admin2@ejemplo.com',
                    numero_telefonico: '3112345678',
                    estado: 'habilitado'
                },
                {
                    id_usuario: 5,
                    rol: 'personal de apoyo',
                    tipo_documento: 'cedula de ciudadanía',
                    numero_documento: '3456789012',
                    nombre: 'Soporte Técnico',
                    email: 'soporte@ejemplo.com',
                    numero_telefonico: '3223456789',
                    estado: 'habilitado'
                },
                {
                    id_usuario: 6,
                    rol: 'visitante',
                    tipo_documento: 'PEP',
                    numero_documento: '4567890123',
                    nombre: 'Visitante Externo',
                    email: 'externo@ejemplo.com',
                    numero_telefonico: '3334567890',
                    estado: 'deshabilitado'
                }
            ];
            
            state.usuarios = datosEjemplo;
            state.usuariosFiltrados = [...datosEjemplo];
            calcularPaginacion();
            renderizarUsuarios();
        }
    }

    // Función para calcular la paginación
    function calcularPaginacion() {
        state.totalPaginas = Math.ceil(state.usuariosFiltrados.length / state.elementosPorPagina);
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

    // Función para renderizar usuarios en tarjetas
    function renderizarUsuarios() {
        cardsContainer.innerHTML = '';
        
        if (state.usuariosFiltrados.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.innerHTML = `
                <i class="fas fa-search empty-state__icon"></i>
                <h3 class="empty-state__title">No se encontraron usuarios</h3>
                <p class="empty-state__message">No hay usuarios que coincidan con tu búsqueda. Intenta con otros términos o criterios de filtrado.</p>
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
                    state.usuariosFiltrados = [...state.usuarios];
                    
                    // Resetear los botones de filtro
                    document.querySelectorAll('.filter__button').forEach(btn => {
                        btn.classList.remove('filter__button--active', 'filter__button--asc', 'filter__button--desc');
                    });
                    
                    calcularPaginacion();
                    renderizarUsuarios();
                });
            }
            
            return;
        }

        // Obtener los usuarios para la página actual
        const inicio = (state.paginaActual - 1) * state.elementosPorPagina;
        const fin = inicio + state.elementosPorPagina;
        const usuariosPagina = state.usuariosFiltrados.slice(inicio, fin);

        usuariosPagina.forEach(usuario => {
            // Clonar el template
            const card = document.importNode(cardTemplate.content, true).querySelector('.user-card');
            
            // Añadir clase si el usuario está seleccionado
            if (state.usuariosSeleccionados.has(usuario.id_usuario)) {
                card.classList.add('user-card--selected');
            }

            // Mapear el rol de la base de datos al formato de visualización
            let rolMostrar = usuario.rol;
            if (rolMostrar === 'personal de apoyo') rolMostrar = 'PAP';
            if (rolMostrar === 'visitante') rolMostrar = 'Visitante';
            if (rolMostrar === 'Administrador') rolMostrar = 'Admin';

            // Llenar los datos de la tarjeta
            card.querySelector('.user-card__name').textContent = usuario.nombre;
            card.querySelector('.user-card__role').textContent = rolMostrar;
            card.querySelector('.user-card__id').textContent = `ID: ${usuario.id_usuario}`;
            card.querySelector('.user-card__email').textContent = `Email: ${usuario.email}`;
            card.querySelector('.user-card__documento').textContent = `Documento: ${usuario.tipo_documento} - ${usuario.numero_documento}`;
            card.querySelector('.user-card__telefono').textContent = `Teléfono: ${usuario.numero_telefonico}`;
            card.querySelector('.user-card__estado').textContent = `Estado: ${usuario.estado}`;
            // Configurar el estado
            const userStatus = card.querySelector('.user-card__status');
            userStatus.textContent = usuario.estado === 'habilitado' ? 'Activo' : 'Inactivo';
            if (usuario.estado === 'deshabilitado') {
                userStatus.classList.add('user-card__status--disabled');
            }
            
            card.querySelector('.user-card__id').textContent = `ID: ${usuario.id_usuario}`;
            card.querySelector('.user-card__email').textContent = `Email: ${usuario.email}`;
            
            // Configurar el checkbox
            const checkbox = card.querySelector('.checkbox__input');
            checkbox.dataset.id = usuario.id_usuario;
            checkbox.checked = state.usuariosSeleccionados.has(usuario.id_usuario);
            
            // Configurar los botones de acción
            const btnEditar = card.querySelector('.btn-edit');
            btnEditar.dataset.id = usuario.id_usuario;
            
            const btnVer = card.querySelector('.btn-view');
            btnVer.dataset.id = usuario.id_usuario;
            
            // Configurar los items del dropdown
            const dropdownItems = card.querySelectorAll('.dropdown__item');
            dropdownItems.forEach(item => {
                item.dataset.id = usuario.id_usuario;
            });
            
            cardsContainer.appendChild(card);
        });
        
        // Actualizar contador de seleccionados
        actualizarContadorSeleccionados();
        
        // Añadir event listeners a los elementos generados
        agregarEventListeners();
    }
    
    // Función para agregar event listeners a los elementos generados dinámicamente
    function agregarEventListeners() {
        // Event listeners para checkboxes
        document.querySelectorAll('.checkbox__input').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const userId = parseInt(e.target.dataset.id);
                const card = e.target.closest('.user-card');
                
                if (e.target.checked) {
                    state.usuariosSeleccionados.add(userId);
                    card.classList.add('user-card--selected');
                } else {
                    state.usuariosSeleccionados.delete(userId);
                    card.classList.remove('user-card--selected');
                }
                
                actualizarContadorSeleccionados();
            });
        });
        
        // Event listeners para botones de editar
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const userId = e.target.closest('.btn-edit').dataset.id;
                window.location.href = `actualizar-usuario.html?id=${userId}`;
            });
        });
        
        // Event listeners para botones de ver
        document.querySelectorAll('.btn-view').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const userId = e.target.closest('.btn-view').dataset.id;
                // Aquí podrías abrir un modal o navegar a una página de detalles
                mostrarNotificacion('Ver detalles', `Mostrando detalles del usuario ID: ${userId}`, 'info');
            });
        });
        
        // Event listeners para items del dropdown
        document.querySelectorAll('.dropdown__item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const userId = e.target.dataset.id;
                const action = e.target.textContent.trim().toLowerCase();
                
                if (action === 'editar') {
                    window.location.href = `actualizar-usuario.html?id=${userId}`;
                } else if (action === 'ver detalles') {
                    mostrarNotificacion('Ver detalles', `Mostrando detalles del usuario ID: ${userId}`, 'info');
                } else if (action === 'deshabilitar') {
                    mostrarNotificacion('Usuario deshabilitado', `El usuario ID: ${userId} ha sido deshabilitado`, 'warning');
                }
            });
        });
    }

    // Función para actualizar el contador de seleccionados
    function actualizarContadorSeleccionados() {
        contadorSeleccionados.textContent = state.usuariosSeleccionados.size;
    }

    // Función para filtrar usuarios
    function filtrarUsuarios() {
        state.busqueda = buscarInput.value.toLowerCase();
        
        state.usuariosFiltrados = state.usuarios.filter(usuario => {
            return (
                usuario.nombre.toLowerCase().includes(state.busqueda) ||
                usuario.numero_documento.toLowerCase().includes(state.busqueda) ||
                usuario.rol.toLowerCase().includes(state.busqueda) ||
                usuario.email.toLowerCase().includes(state.busqueda)
            );
        });
        
        // Resetear a la primera página
        state.paginaActual = 1;
        
        // Aplicar ordenamiento si existe
        if (state.filtroActual) {
            ordenarUsuarios(state.filtroActual, false);
        } else {
            calcularPaginacion();
            renderizarUsuarios();
        }
        
        // Mostrar/ocultar el botón de limpiar búsqueda
        if (state.busqueda) {
            clearSearch.style.opacity = '1';
        } else {
            clearSearch.style.opacity = '0';
        }
    }

    // Función para ordenar usuarios
    function ordenarUsuarios(criterio, toggleOrden = true) {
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
        if (criterio === 'id') {
            botonActivo = filtroId;
        } else if (criterio === 'nombre') {
            botonActivo = filtroNombre;
        } else if (criterio === 'rol') {
            botonActivo = filtroRol;
        }
        
        if (botonActivo) {
            botonActivo.classList.add('filter__button--active');
            botonActivo.classList.add(state.ordenAscendente ? 'filter__button--asc' : 'filter__button--desc');
        }
        
        // Ordenar los usuarios
        switch (criterio) {
            case 'id':
                state.usuariosFiltrados.sort((a, b) => {
                    return state.ordenAscendente 
                        ? a.id_usuario - b.id_usuario 
                        : b.id_usuario - a.id_usuario;
                });
                break;
            case 'nombre':
                state.usuariosFiltrados.sort((a, b) => {
                    return state.ordenAscendente 
                        ? a.nombre.localeCompare(b.nombre) 
                        : b.nombre.localeCompare(a.nombre);
                });
                break;
            case 'rol':
                state.usuariosFiltrados.sort((a, b) => {
                    return state.ordenAscendente 
                        ? a.rol.localeCompare(b.rol) 
                        : b.rol.localeCompare(a.rol);
                });
                break;
            default:
                break;
        }
        
        calcularPaginacion();
        renderizarUsuarios();
    }

    // Función para seleccionar/deseleccionar todos los usuarios
    function seleccionarTodos() {
        state.usuariosFiltrados.forEach(usuario => {
            state.usuariosSeleccionados.add(usuario.id_usuario);
        });
        renderizarUsuarios();
        mostrarNotificacion('Usuarios seleccionados', 'Todos los usuarios han sido seleccionados', 'success');
    }

    function deseleccionarTodos() {
        state.usuariosSeleccionados.clear();
        renderizarUsuarios();
        mostrarNotificacion('Selección limpiada', 'Se ha limpiado la selección de usuarios', 'info');
    }

    // Función para exportar usuarios seleccionados
    function exportarUsuarios() {
        const usuariosParaExportar = state.usuarios
        // Obtener los encabezados de las columnas del primer objeto (si existe)
        const headers = usuariosParaExportar.length > 0 ? Object.keys(usuariosParaExportar[0]) : [];
    
        // Crear el array de datos con los encabezados primero
        const data = [headers];
    
        // Agregar los datos de cada usuario seleccionado
        usuariosParaExportar.forEach((usuario) => {
            data.push(Object.values(usuario));
        });
    
        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.aoa_to_sheet(data);
    
        XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte de Usuarios");
    
        XLSX.writeFile(workbook, "reporte_usuarios.xlsx");
    }

    // Función para mostrar notificaciones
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
    
    // Función para cerrar una notificación
    function cerrarNotificacion(notificacion) {
        notificacion.classList.add('notification--fadeOut');
        setTimeout(() => {
            notificacion.remove();
        }, 300);
    }

    // Función para cambiar de página
    function cambiarPagina(pagina) {
        if (pagina < 1 || pagina > state.totalPaginas) return;
        
        state.paginaActual = pagina;
        calcularPaginacion();
        renderizarUsuarios();
    }

    // Event Listeners
    buscarInput.addEventListener('input', filtrarUsuarios);
    
    clearSearch.addEventListener('click', () => {
        buscarInput.value = '';
        filtrarUsuarios();
    });
    
    btnSeleccionarTodos.addEventListener('click', seleccionarTodos);
    btnDeseleccionarTodos.addEventListener('click', deseleccionarTodos);
    btnExportar.addEventListener('click', exportarUsuarios);
    
    filtroId.addEventListener('click', () => ordenarUsuarios('id'));
    filtroNombre.addEventListener('click', () => ordenarUsuarios('nombre'));
    filtroRol.addEventListener('click', () => ordenarUsuarios('rol'));
    
    // Event listener para el toggle del sidebar
    sidebarToggle.addEventListener('click', () => {
        app.classList.toggle('app--sidebar-collapsed');
        sidebar.classList.toggle('sidebar--open');
    });
    
    // Event listeners para la paginación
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

    // Inicializar la aplicación
    obtenerUsuarios();
});