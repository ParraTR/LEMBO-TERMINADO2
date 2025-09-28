document.addEventListener("DOMContentLoaded", () => {
    // Constantes para endpoints de API
    const API_BASE_URL = "http://localhost:5500"
  
    // Estado de la aplicación
    const state = {
      producciones: [],
      produccionesFiltradas: [],
      produccionesSeleccionadas: new Set(),
      filtroActual: null,
      ordenAscendente: true,
      busqueda: "",
      paginaActual: 1,
      elementosPorPagina: 12,
      totalPaginas: 1,
    }
    
    // Referencias a elementos del DOM
    const app = document.querySelector(".app")
    const sidebar = document.querySelector(".sidebar")
    const sidebarToggle = document.getElementById("sidebar-toggle")
    const cardsContainer = document.getElementById("cards-container")
    const buscarInput = document.getElementById("buscar-input")
    const clearSearch = document.getElementById("clear-search")
    const btnSeleccionarTodos = document.getElementById("btn-seleccionar-todos")
    const btnDeseleccionarTodos = document.getElementById("btn-deseleccionar-todos")
    const filtroId = document.getElementById("filtro-id")
    const filtroNombre = document.getElementById("filtro-nombre")
    const filtroCultivo = document.getElementById("filtro-cultivo")
    const filtroFecha = document.getElementById("filtro-fecha")
    const filtroInversion = document.getElementById("filtro-inversion")
    const contadorSeleccionados = document.getElementById("contador-seleccionados")
    const cardTemplate = document.getElementById("card-template")
    const notificationsContainer = document.getElementById("notifications-container")
    const generarReporteContainer = document.getElementById("generar-reporte")
  
    // Inicializar la aplicación
    inicializarApp()
  
    /**
     * Inicializa la aplicación y carga los datos iniciales
     */
    function inicializarApp() {
      // Cargar producciones
      cargarProducciones()
  
      // Configurar event listeners
      configurarEventListeners()
    }
  
    /**
     * Configura todos los event listeners de la aplicación
     */
    function configurarEventListeners() {
      // Búsqueda
      buscarInput.addEventListener("input", filtrarProducciones)
  
      clearSearch.addEventListener("click", () => {
        buscarInput.value = ""
        filtrarProducciones()
      })
  
      // Selección
      btnSeleccionarTodos.addEventListener("click", seleccionarTodos)
      btnDeseleccionarTodos.addEventListener("click", deseleccionarTodos)
  
      // Filtros
      filtroId.addEventListener("click", () => ordenarProducciones("id_produccion"))
      filtroNombre.addEventListener("click", () => ordenarProducciones("nombre"))
      filtroCultivo.addEventListener("click", () => ordenarProducciones("cultivo_id"))
      filtroFecha.addEventListener("click", () => ordenarProducciones("fecha_inicio"))
      filtroInversion.addEventListener("click", () => ordenarProducciones("inversion"))
  
      // Toggle del sidebar
      sidebarToggle.addEventListener("click", () => {
        app.classList.toggle("app--sidebar-collapsed")
        sidebar.classList.toggle("sidebar--open")
      })
  
      // Paginación
      document.querySelectorAll(".pagination__button").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const isPrev = e.currentTarget.classList.contains("pagination__button--prev")
          if (isPrev) {
            cambiarPagina(state.paginaActual - 1)
          } else {
            cambiarPagina(state.paginaActual + 1)
          }
        })
      })
    }
  
    
    /**
     * Carga las producciones desde el servidor
     */
    async function cargarProducciones() {
      try {
        const response = await fetch(`${API_BASE_URL}/producciones`)
  
        if (!response.ok) {
          throw new Error("Error al obtener producciones")
        }
  
        const data = await response.json()
        state.producciones = data
        state.produccionesFiltradas = [...data]
        



        // Cargar información adicional (cultivos, ciclos, etc.)
        await cargarInformacionAdicional()
  
        calcularPaginacion()
        renderizarProducciones()
      } catch (error) {
        console.error("Error al cargar producciones:", error)
        mostrarNotificacion(
          "Error",
          "No se pudieron cargar las producciones. Intente nuevamente más tarde.",
          "error",
        )
  
        // Para desarrollo, usar datos de ejemplo si la API falla
        cargarDatosEjemplo()
      }
    }
  
    /**
     * Carga información adicional necesaria para mostrar las producciones
     */
    async function cargarInformacionAdicional() {
      try {
        // Cargar información de ciclos
        const ciclosResponse = await fetch(`${API_BASE_URL}/ciclos_cultivo`)
        if (ciclosResponse.ok) {
          const ciclosData = await ciclosResponse.json()
          state.ciclos = ciclosData.results
        }
  
        // Cargar información de usuarios
        const usuariosResponse = await fetch(`${API_BASE_URL}/usuarios`)
        if (usuariosResponse.ok) {
          const usuariosData = await usuariosResponse.json()
          state.usuarios = usuariosData.results
        }
      } catch (error) {
        console.error("Error al cargar información adicional:", error)
        // Usar datos de ejemplo para información adicional
        state.cultivos = [
          { id_cultivo: 1, nombre: "Tomate" },
          { id_cultivo: 2, nombre: "Lechuga" },
          { id_cultivo: 3, nombre: "Maíz" },
          { id_cultivo: 4, nombre: "Fresa" },
          { id_cultivo: 5, nombre: "Zanahoria" },
        ]
  
        state.ciclos = [
          { id_ciclo: "CICLO-001", nombre_ciclo: "Ciclo de Tomates Primavera 2023" },
          { id_ciclo: "CICLO-002", nombre_ciclo: "Ciclo de Maíz Verano 2023" },
          { id_ciclo: "CICLO-003", nombre_ciclo: "Ciclo de Lechuga Otoño 2022" },
        ]
  
        state.usuarios = [
          { id_usuario: 1, nombre: "Juan Pérez" },
          { id_usuario: 2, nombre: "María Rodríguez" },
          { id_usuario: 3, nombre: "Carlos Gómez" },
        ]
      }
    }
  
    /**
     * Carga datos de ejemplo para desarrollo
     */
    function cargarDatosEjemplo() {
      const datosEjemplo = [
        {
          id_produccion: "PROD-001",
          nombre: "Producción de Tomates Orgánicos",
          cultivo_id: 1,
          fecha_inicio: "2023-03-15",
          meta: 5000.00,
          responsable_general: "Juan Pérez",
          id_responsable: 1,
          id_ciclo: "CICLO-001",
          fecha_fin: "2023-07-30",
          inversion: 2500.00,
        },
        {
          id_produccion: "PROD-002",
          nombre: "Producción de Maíz Dulce",
          cultivo_id: 3,
          fecha_inicio: "2023-05-10",
          meta: 8000.00,
          responsable_general: "María Rodríguez",
          id_responsable: 2,
          id_ciclo: "CICLO-002",
          fecha_fin: "2023-09-15",
          inversion: 3800.00,
        },
        {
          id_produccion: "PROD-003",
          nombre: "Producción de Lechuga Hidropónica",
          cultivo_id: 2,
          fecha_inicio: "2023-02-20",
          meta: 3000.00,
          responsable_general: "Carlos Gómez",
          id_responsable: 3,
          id_ciclo: "CICLO-003",
          fecha_fin: "2023-05-10",
          inversion: 1800.00,
        },
        {
          id_produccion: "PROD-004",
          nombre: "Producción de Fresas Premium",
          cultivo_id: 4,
          fecha_inicio: "2023-04-05",
          meta: 6000.00,
          responsable_general: "Ana Martínez",
          id_responsable: 1,
          id_ciclo: "CICLO-001",
          fecha_fin: "2023-08-20",
          inversion: 3200.00,
        },
        {
          id_produccion: "PROD-005",
          nombre: "Producción de Zanahorias Orgánicas",
          cultivo_id: 5,
          fecha_inicio: "2023-03-01",
          meta: 4500.00,
          responsable_general: "Pedro Sánchez",
          id_responsable: 2,
          id_ciclo: "CICLO-002",
          fecha_fin: "2023-06-15",
          inversion: 2100.00,
        },
      ]
  
      state.producciones = datosEjemplo
      state.produccionesFiltradas = [...datosEjemplo]
  
      // Cargar información adicional de ejemplo
      state.cultivos = [
        { id_cultivo: 1, nombre: "Tomate" },
        { id_cultivo: 2, nombre: "Lechuga" },
        { id_cultivo: 3, nombre: "Maíz" },
        { id_cultivo: 4, nombre: "Fresa" },
        { id_cultivo: 5, nombre: "Zanahoria" },
      ]
  
      state.ciclos = [
        { id_ciclo: "CICLO-001", nombre_ciclo: "Ciclo de Tomates Primavera 2023" },
        { id_ciclo: "CICLO-002", nombre_ciclo: "Ciclo de Maíz Verano 2023" },
        { id_ciclo: "CICLO-003", nombre_ciclo: "Ciclo de Lechuga Otoño 2022" },
      ]
  
      state.usuarios = [
        { id_usuario: 1, nombre: "Juan Pérez" },
        { id_usuario: 2, nombre: "María Rodríguez" },
        { id_usuario: 3, nombre: "Carlos Gómez" },
      ]
  
      calcularPaginacion()
      renderizarProducciones()
    }
  
    /**
     * Calcula la paginación basada en las producciones filtradas
     */
    function calcularPaginacion() {
      state.totalPaginas = Math.ceil(state.produccionesFiltradas.length / state.elementosPorPagina)
      if (state.paginaActual > state.totalPaginas) {
        state.paginaActual = Math.max(1, state.totalPaginas)
      }
  
      // Actualizar la información de paginación en la UI
      const paginationInfo = document.querySelector(".pagination__info")
      if (paginationInfo) {
        paginationInfo.textContent = `Página ${state.paginaActual} de ${state.totalPaginas}`
      }
  
      // Habilitar/deshabilitar botones de paginación
      const prevBtn = document.querySelector(".pagination__button--prev")
      const nextBtn = document.querySelector(".pagination__button--next")
  
      if (prevBtn) {
        prevBtn.disabled = state.paginaActual <= 1
      }
  
      if (nextBtn) {
        nextBtn.disabled = state.paginaActual >= state.totalPaginas
      }
    }
  
    /**
     * Renderiza las producciones en la interfaz
     */
    function renderizarProducciones() {
      cardsContainer.innerHTML = ""
  
      if (state.produccionesFiltradas.length === 0) {
        mostrarEstadoVacio()
        return
      }
  
      // Obtener las producciones para la página actual
      const inicio = (state.paginaActual - 1) * state.elementosPorPagina
      const fin = inicio + state.elementosPorPagina
      const produccionesPagina = state.produccionesFiltradas.slice(inicio, fin)
  
      produccionesPagina.forEach((produccion) => {
        // Clonar el template
        const card = document.importNode(cardTemplate.content, true).querySelector(".produccion-card")
  
        // Añadir clase si la producción está seleccionada
        if (state.produccionesSeleccionadas.has(produccion.id_produccion)) {
          card.classList.add("produccion-card--selected")
        }
  
        // Llenar los datos de la tarjeta
        card.querySelector(".produccion-card__name").textContent = produccion.nombre
  
        // Obtener información del cultivo
        const cultivo = state.cultivos?.find((c) => c.id_cultivo === produccion.cultivo_id)
        const cultivoNombre = cultivo ? cultivo.nombre : `Cultivo ID: ${produccion.cultivo_id}`
        card.querySelector(".produccion-card__cultivo").textContent = cultivoNombre
  
        // Obtener información del ciclo
        const ciclo = state.ciclos?.find((c) => c.id_ciclo === produccion.id_ciclo)
        const cicloNombre = ciclo ? ciclo.nombre_ciclo : produccion.id_ciclo
        card.querySelector(".produccion-card__ciclo").textContent = cicloNombre
  
        // Información adicional
        card.querySelector(".produccion-card__id").textContent = `ID: ${produccion.id_produccion}`
  
        // Formatear fechas
        const fechaInicio = new Date(produccion.fecha_inicio)
        const fechaFin = produccion.fecha_fin ? new Date(produccion.fecha_fin) : null
  
        const fechaInicioFormateada = fechaInicio.toLocaleDateString("es-ES", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
  
        let fechasTexto = `Inicio: ${fechaInicioFormateada}`
        if (fechaFin) {
          const fechaFinFormateada = fechaFin.toLocaleDateString("es-ES", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })
          fechasTexto += ` | Fin: ${fechaFinFormateada}`
        } else {
          fechasTexto += " | Fin: No definido"
        }
  
        card.querySelector(".produccion-card__dates").textContent = fechasTexto
        card.querySelector(".produccion-card__responsable").textContent = `Responsable: ${produccion.responsable_general}`
  
        // Formatear valores financieros
        const inversionFormateada = new Intl.NumberFormat("es-ES", {
          style: "currency",
          currency: "COP",
        }).format(produccion.inversion)
  
        const metaFormateada = new Intl.NumberFormat("es-ES", {
          style: "currency",
          currency: "COP",
        }).format(produccion.meta)
  
        card.querySelector(".financial-item__value--inversion").textContent = inversionFormateada
        card.querySelector(".financial-item__value--meta").textContent = metaFormateada
  
        // Configurar el checkbox
        const checkbox = card.querySelector(".checkbox__input")
        checkbox.dataset.id = produccion.id_produccion
        checkbox.checked = state.produccionesSeleccionadas.has(produccion.id_produccion)
  
        // Configurar los botones de acción
        const btnEditar = card.querySelector(".btn-edit")
        btnEditar.dataset.id = produccion.id_produccion
  
        cardsContainer.appendChild(card)
      })
  
      // Actualizar contador de seleccionados
      actualizarContadorSeleccionados()
  
      // Añadir event listeners a los elementos generados
      agregarEventListeners()
    }
  
    /**
     * Muestra un estado vacío cuando no hay producciones
     */
    function mostrarEstadoVacio() {
      const emptyState = document.createElement("div")
      emptyState.className = "empty-state"
      emptyState.innerHTML = `
              <i class="fas fa-search empty-state__icon"></i>
              <h3 class="empty-state__title">No se encontraron producciones</h3>
              <p class="empty-state__message">No hay producciones que coincidan con tu búsqueda. Intenta con otros términos o criterios de filtrado.</p>
              <button class="button button--primary" id="btn-clear-filters">
                  <i class="button__icon fas fa-times"></i>
                  <span class="button__text">Limpiar filtros</span>
              </button>
          `
      cardsContainer.appendChild(emptyState)
  
      // Agregar event listener al botón de limpiar filtros
      const btnClearFilters = document.getElementById("btn-clear-filters")
      if (btnClearFilters) {
        btnClearFilters.addEventListener("click", () => {
          buscarInput.value = ""
          state.busqueda = ""
          state.filtroActual = null
          state.ordenAscendente = true
          state.produccionesFiltradas = [...state.producciones]
  
          // Resetear los botones de filtro
          document.querySelectorAll(".filter__button").forEach((btn) => {
            btn.classList.remove("filter__button--active", "filter__button--asc", "filter__button--desc")
          })
  
          calcularPaginacion()
          renderizarProducciones()
        })
      }
    }
    /**
     * Agrega event listeners a los elementos generados dinámicamente
     */
    function agregarEventListeners() {
      // Event listeners para checkboxes
      document.querySelectorAll(".checkbox__input").forEach((checkbox) => {
        checkbox.addEventListener("change", (e) => {
          const produccionId = e.target.dataset.id
          const card = e.target.closest(".produccion-card")
  
          if (e.target.checked) {
            state.produccionesSeleccionadas.add(produccionId)
            card.classList.add("produccion-card--selected")
          } else {
            state.produccionesSeleccionadas.delete(produccionId)
            card.classList.remove("produccion-card--selected")
          }
  
          actualizarContadorSeleccionados()
        })
      })
  
      // Event listeners para botones de editar
      document.querySelectorAll(".btn-edit").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const produccionId = e.target.closest(".btn-edit").dataset.id
          window.location.href = `actualizar-produciones.html?id=${produccionId}`
        })
      })
      document.querySelectorAll(".produccion-card").forEach((card) => {
        card.addEventListener("click", (e) => {
            // Ignore clicks on checkbox or action buttons
            console.log("se metio")
            if (e.target.closest('.checkbox') || e.target.closest('.produccion-card__actions')) {
                return;
            }
            
            const produccionId = card.querySelector(".btn-edit").dataset.id;
            window.location.href = `Visualizar-produccion.html?id=${produccionId}`;
        });
      });
    }
  
    /**
     * Actualiza el contador de producciones seleccionadas
     */
    function actualizarContadorSeleccionados() {
      contadorSeleccionados.textContent = state.produccionesSeleccionadas.size
    }
  
    /**
     * Filtra las producciones según el texto de búsqueda
     */
    function filtrarProducciones() {
      state.busqueda = buscarInput.value.toLowerCase()
  
      state.produccionesFiltradas = state.producciones.filter((produccion) => {
        // Buscar en el nombre de la producción
        if (produccion.nombre.toLowerCase().includes(state.busqueda)) {
          return true
        }
  
        // Buscar en el ID de la producción
        if (produccion.id_produccion.toLowerCase().includes(state.busqueda)) {
          return true
        }
  
        // Buscar en el responsable
        if (produccion.responsable_general && produccion.responsable_general.toLowerCase().includes(state.busqueda)) {
          return true
        }
  
        // Buscar en el nombre del cultivo
        const cultivo = state.cultivos?.find((c) => c.id_cultivo === produccion.cultivo_id)
        if (cultivo && cultivo.nombre.toLowerCase().includes(state.busqueda)) {
          return true
        }
  
        // Buscar en el nombre del ciclo
        const ciclo = state.ciclos?.find((c) => c.id_ciclo === produccion.id_ciclo)
        if (ciclo && ciclo.nombre_ciclo.toLowerCase().includes(state.busqueda)) {
          return true
        }
  
        return false
      })
  
      // Resetear a la primera página
      state.paginaActual = 1
  
      // Aplicar ordenamiento si existe
      if (state.filtroActual) {
        ordenarProducciones(state.filtroActual, false)
      } else {
        calcularPaginacion()
        renderizarProducciones()
      }
  
      // Mostrar/ocultar el botón de limpiar búsqueda
      if (state.busqueda) {
        clearSearch.style.opacity = "1"
      } else {
        clearSearch.style.opacity = "0"
      }
    }
  
    /**
     * Ordena las producciones según el criterio especificado
     * @param {string} criterio - Criterio de ordenamiento
     * @param {boolean} toggleOrden - Indica si se debe alternar el orden
     */
    function ordenarProducciones(criterio, toggleOrden = true) {
      // Actualizar botones de filtro
      document.querySelectorAll(".filter__button").forEach((btn) => {
        btn.classList.remove("filter__button--active", "filter__button--asc", "filter__button--desc")
      })
  
      // Si es el mismo criterio y se debe alternar, invertir el orden
      if (state.filtroActual === criterio && toggleOrden) {
        state.ordenAscendente = !state.ordenAscendente
      } else {
        state.filtroActual = criterio
        if (toggleOrden) {
          state.ordenAscendente = true
        }
      }
  
      // Actualizar el botón activo
      let botonActivo
      switch (criterio) {
        case "id_produccion":
          botonActivo = filtroId
          break
        case "nombre":
          botonActivo = filtroNombre
          break
        case "cultivo_id":
          botonActivo = filtroCultivo
          break
        case "fecha_inicio":
          botonActivo = filtroFecha
          break
        case "inversion":
          botonActivo = filtroInversion
          break
      }
  
      if (botonActivo) {
        botonActivo.classList.add("filter__button--active")
        botonActivo.classList.add(state.ordenAscendente ? "filter__button--asc" : "filter__button--desc")
      }
  
      // Ordenar las producciones
      state.produccionesFiltradas.sort((a, b) => {
        let valorA, valorB
  
        switch (criterio) {
          case "id_produccion":
            valorA = a.id_produccion.toLowerCase()
            valorB = b.id_produccion.toLowerCase()
            break
          case "nombre":
            valorA = a.nombre.toLowerCase()
            valorB = b.nombre.toLowerCase()
            break
          case "cultivo_id":
            valorA = a.cultivo_id
            valorB = b.cultivo_id
            break
          case "fecha_inicio":
            valorA = new Date(a.fecha_inicio).getTime()
            valorB = new Date(b.fecha_inicio).getTime()
            break
          case "inversion":
            valorA = parseFloat(a.inversion)
            valorB = parseFloat(b.inversion)
            break
          default:
            valorA = a.id_produccion.toLowerCase()
            valorB = b.id_produccion.toLowerCase()
        }
  
        if (typeof valorA === "string" && typeof valorB === "string") {
          return state.ordenAscendente ? valorA.localeCompare(valorB) : valorB.localeCompare(valorA)
        } else {
          return state.ordenAscendente ? valorA - valorB : valorB - valorA
        }
      })
  
      calcularPaginacion()
      renderizarProducciones()
    }
  
    /**
     * Selecciona todas las producciones filtradas
     */
    function seleccionarTodos() {
      state.produccionesFiltradas.forEach((produccion) => {
        state.produccionesSeleccionadas.add(produccion.id_produccion)
      })
      renderizarProducciones()
      mostrarNotificacion("Producciones seleccionadas", "Todas las producciones han sido seleccionadas", "success")
    }
  
    /**
     * Deselecciona todas las producciones
     */
    function deseleccionarTodos() {
      state.produccionesSeleccionadas.clear()
      renderizarProducciones()
      mostrarNotificacion("Selección limpiada", "Se ha limpiado la selección de producciones", "info")
    }
  
    /**
     * Cambia a la página especificada
     * @param {number} pagina - Número de página
     */
    function cambiarPagina(pagina) {
      if (pagina < 1 || pagina > state.totalPaginas) return
  
      state.paginaActual = pagina
      calcularPaginacion()
      renderizarProducciones()
    }
  
    /**
     * Muestra una notificación al usuario
     * @param {string} titulo - Título de la notificación
     * @param {string} mensaje - Mensaje de la notificación
     * @param {string} tipo - Tipo de notificación (success, error, warning, info)
     */
    function mostrarNotificacion(titulo, mensaje, tipo = "info") {
      const notificacion = document.createElement("div")
      notificacion.className = `notification notification--${tipo}`
  
      let iconClass = "fa-info-circle"
      if (tipo === "success") iconClass = "fa-check-circle"
      if (tipo === "error") iconClass = "fa-exclamation-circle"
      if (tipo === "warning") iconClass = "fa-exclamation-triangle"
  
      notificacion.innerHTML = `
              <i class="notification__icon fas ${iconClass}"></i>
              <div class="notification__content">
                  <h4 class="notification__title">${titulo}</h4>
                  <p class="notification__message">${mensaje}</p>
              </div>
              <button class="notification__close">
                  <i class="fas fa-times"></i>
              </button>
          `
  
      notificationsContainer.appendChild(notificacion)
  
      // Agregar event listener para cerrar la notificación
      const closeBtn = notificacion.querySelector(".notification__close")
      closeBtn.addEventListener("click", () => {
        cerrarNotificacion(notificacion)
      })
  
      // Auto cerrar después de 5 segundos
      setTimeout(() => {
        cerrarNotificacion(notificacion)
      }, 5000)
    }
  
    /**
     * Cierra una notificación con animación
     * @param {HTMLElement} notificacion - El elemento de notificación a cerrar
     */
    function cerrarNotificacion(notificacion) {
      notificacion.classList.add("notification--fadeOut")
      setTimeout(() => {
        notificacion.remove()
      }, 300)
    }

    
    generarReporteContainer.addEventListener("click", () => {
      // Obtener los encabezados de las columnas del primer objeto (si existe)
      const headers = state.producciones.length > 0 ? Object.keys(state.producciones[0]) : [];
    
      // Crear el array de datos con los encabezados primero
      const data = [headers];
    
      // Agregar los datos de cada producción
      state.producciones.forEach((produccion) => {
        data.push(Object.values(produccion));
      });
    
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.aoa_to_sheet(data);
    
      XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte_producciones");
    
      XLSX.writeFile(workbook, "reporte.xlsx");
    });
  })
  