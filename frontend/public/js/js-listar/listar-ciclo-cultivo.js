document.addEventListener("DOMContentLoaded", () => {
    // Constantes para endpoints de API
    const API_BASE_URL = "http://localhost:5500"
  
    // Estado de la aplicación
    const state = {
      ciclos: [],
      ciclosFiltrados: [],
      ciclosSeleccionados: new Set(),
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
    const filtroEstado = document.getElementById("filtro-estado")
    const filtroFecha = document.getElementById("filtro-fecha")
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
      // Cargar ciclos
      cargarCiclos()
  
      // Configurar event listeners
      configurarEventListeners()
    }
  
    /**
     * Configura todos los event listeners de la aplicación
     */
    function configurarEventListeners() {
      // Búsqueda
      buscarInput.addEventListener("input", filtrarCiclos)
      generarReporteContainer.addEventListener("click", exportarCiclosExcel);
      clearSearch.addEventListener("click", () => {
        buscarInput.value = ""
        filtrarCiclos()
      })
  
      // Selección
      btnSeleccionarTodos.addEventListener("click", seleccionarTodos)
      btnDeseleccionarTodos.addEventListener("click", deseleccionarTodos)
  
      // Filtros
      filtroId.addEventListener("click", () => ordenarCiclos("id_ciclo"))
      filtroNombre.addEventListener("click", () => ordenarCiclos("nombre_ciclo"))
      filtroEstado.addEventListener("click", () => ordenarCiclos("estado"))
      filtroFecha.addEventListener("click", () => ordenarCiclos("fecha_plantacion"))
  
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
     * Carga los ciclos desde el servidor
     */
    async function cargarCiclos() {
      try {
        const response = await fetch(`${API_BASE_URL}/ciclo-cultivo`)
        console.log(response)
  
        if (!response.ok) {
          throw new Error("Error al obtener ciclos de cultivo")
        }
  
        const data = await response.json()
        state.ciclos = data.results
        state.ciclosFiltrados = [...data.results]
  
        calcularPaginacion()
        renderizarCiclos()
      } catch (error) {
        console.error("Error al cargar ciclos:", error)
        mostrarNotificacion(
          "Error",
          "No se pudieron cargar los ciclos de cultivo. Intente nuevamente más tarde.",
          "error",
        )
  
        // Para desarrollo, usar datos de ejemplo si la API falla
        cargarDatosEjemplo()
      }
    }
  
    /**
     * Carga datos de ejemplo para desarrollo
     */
    function cargarDatosEjemplo() {
      const datosEjemplo = [
        {
          id_ciclo: "CICLO-001",
          nombre_ciclo: "Ciclo de Tomates Primavera 2023",
          descripcion: "Ciclo de cultivo de tomates para la temporada de primavera",
          novedades: "Se observó un crecimiento acelerado debido a las condiciones climáticas favorables",
          fecha_plantacion: "2023-03-15",
          fecha_cosecha: "2023-06-20",
          estado: "Habilitado",
          fecha_creacion: "2023-02-28T10:15:00",
        },
        {
          id_ciclo: "CICLO-002",
          nombre_ciclo: "Ciclo de Maíz Verano 2023",
          descripcion: "Ciclo de cultivo de maíz para la temporada de verano",
          novedades: "Se aplicó un nuevo fertilizante orgánico que mejoró el rendimiento",
          fecha_plantacion: "2023-05-10",
          fecha_cosecha: "2023-08-25",
          estado: "Habilitado",
          fecha_creacion: "2023-04-20T14:30:00",
        },
        {
          id_ciclo: "CICLO-003",
          nombre_ciclo: "Ciclo de Lechuga Otoño 2022",
          descripcion: "Ciclo de cultivo de lechuga para la temporada de otoño",
          novedades: "Ciclo finalizado con rendimiento por debajo de lo esperado debido a plagas",
          fecha_plantacion: "2022-09-05",
          fecha_cosecha: "2022-11-10",
          estado: "Deshabilitado",
          fecha_creacion: "2022-08-20T09:45:00",
        },
        {
          id_ciclo: "CICLO-004",
          nombre_ciclo: "Ciclo de Fresas Primavera 2023",
          descripcion: "Ciclo de cultivo de fresas para la temporada de primavera",
          novedades: "Se implementó sistema de riego por goteo con excelentes resultados",
          fecha_plantacion: "2023-02-20",
          fecha_cosecha: "2023-05-15",
          estado: "Habilitado",
          fecha_creacion: "2023-01-15T11:20:00",
        },
        {
          id_ciclo: "CICLO-005",
          nombre_ciclo: "Ciclo de Zanahorias Invierno 2022",
          descripcion: "Ciclo de cultivo de zanahorias para la temporada de invierno",
          novedades: "Cultivo resistente a las bajas temperaturas registradas",
          fecha_plantacion: "2022-11-10",
          fecha_cosecha: "2023-02-05",
          estado: "Deshabilitado",
          fecha_creacion: "2022-10-25T16:40:00",
        },
        {
          id_ciclo: "CICLO-006",
          nombre_ciclo: "Ciclo de Papas Verano 2023",
          descripcion: "Ciclo de cultivo de papas para la temporada de verano",
          novedades: "Se realizó rotación de cultivos con excelentes resultados en la calidad del suelo",
          fecha_plantacion: "2023-06-01",
          fecha_cosecha: "2023-09-15",
          estado: "Habilitado",
          fecha_creacion: "2023-05-15T08:30:00",
        },
      ]
  
      state.ciclos = datosEjemplo
      state.ciclosFiltrados = [...datosEjemplo]
  
      calcularPaginacion()
      renderizarCiclos()
    }
  
    /**
     * Calcula la paginación basada en los ciclos filtrados
     */
    function calcularPaginacion() {
      state.totalPaginas = Math.ceil(state.ciclosFiltrados.length / state.elementosPorPagina)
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
     * Renderiza los ciclos en la interfaz
     */
    function renderizarCiclos() {
      cardsContainer.innerHTML = ""
  
      if (state.ciclosFiltrados.length === 0) {
        mostrarEstadoVacio()
        return
      }
  
      // Obtener los ciclos para la página actual
      const inicio = (state.paginaActual - 1) * state.elementosPorPagina
      const fin = inicio + state.elementosPorPagina
      const ciclosPagina = state.ciclosFiltrados.slice(inicio, fin)
  
      ciclosPagina.forEach((ciclo) => {
        // Clonar el template
        const card = document.importNode(cardTemplate.content, true).querySelector(".ciclo-card")
  
        // Añadir clase si el ciclo está seleccionado
        if (state.ciclosSeleccionados.has(ciclo.id_ciclo)) {
          card.classList.add("ciclo-card--selected")
        }
  
        // Llenar los datos de la tarjeta
        card.querySelector(".ciclo-card__name").textContent = ciclo.nombre_ciclo
  
        // Configurar el estado
        const estadoElement = card.querySelector(".ciclo-card__status")
        estadoElement.textContent = ciclo.estado
        estadoElement.classList.add(`ciclo-card__status--${ciclo.estado.toLowerCase()}`)
  
        // Información adicional
        card.querySelector(".ciclo-card__id").textContent = `ID: ${ciclo.id_ciclo}`
  
        // Formatear fechas
        const fechaPlantacion = new Date(ciclo.fecha_plantacion)
        const fechaCosecha = new Date(ciclo.fecha_cosecha)
  
        const fechaPlantacionFormateada = fechaPlantacion.toLocaleDateString("es-ES", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
  
        const fechaCosechaFormateada = fechaCosecha.toLocaleDateString("es-ES", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
  
        card.querySelector(".ciclo-card__dates").textContent =
          `Plantación: ${fechaPlantacionFormateada} | Cosecha: ${fechaCosechaFormateada}`
  
        // Descripción truncada
        const descripcionTruncada =
          ciclo.descripcion.length > 60 ? ciclo.descripcion.substring(0, 60) + "..." : ciclo.descripcion
        card.querySelector(".ciclo-card__description").textContent = descripcionTruncada
  
    
    
  
      
  
        // Configurar el checkbox
        const checkbox = card.querySelector(".checkbox__input")
        checkbox.dataset.id = ciclo.id_ciclo
        checkbox.checked = state.ciclosSeleccionados.has(ciclo.id_ciclo)
  
        // Configurar los botones de acción
        const btnEditar = card.querySelector(".btn-edit")
        btnEditar.dataset.id = ciclo.id_ciclo
  
        cardsContainer.appendChild(card)
      })
  
      // Actualizar contador de seleccionados
      actualizarContadorSeleccionados()
  
      // Añadir event listeners a los elementos generados
      agregarEventListeners()
    }
  
 

   
  
    /**
     * Muestra un estado vacío cuando no hay ciclos
     */
    function mostrarEstadoVacio() {
      const emptyState = document.createElement("div")
      emptyState.className = "empty-state"
      emptyState.innerHTML = `
              <i class="fas fa-search empty-state__icon"></i>
              <h3 class="empty-state__title">No se encontraron ciclos de cultivo</h3>
              <p class="empty-state__message">No hay ciclos de cultivo que coincidan con tu búsqueda. Intenta con otros términos o criterios de filtrado.</p>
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
          state.ciclosFiltrados = [...state.ciclos]
  
          // Resetear los botones de filtro
          document.querySelectorAll(".filter__button").forEach((btn) => {
            btn.classList.remove("filter__button--active", "filter__button--asc", "filter__button--desc")
          })
  
          calcularPaginacion()
          renderizarCiclos()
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
          const cicloId = e.target.dataset.id
          const card = e.target.closest(".ciclo-card")
  
          if (e.target.checked) {
            state.ciclosSeleccionados.add(cicloId)
            card.classList.add("ciclo-card--selected")
          } else {
            state.ciclosSeleccionados.delete(cicloId)
            card.classList.remove("ciclo-card--selected")
          }
  
          actualizarContadorSeleccionados()
        })
      })
  
      // Event listeners para botones de editar
      document.querySelectorAll(".btn-edit").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const cicloId = e.target.closest(".btn-edit").dataset.id
          window.location.href = `actualizarciclocultivo.html?id=${cicloId}`
        })
      })
    }
  
    /**
     * Actualiza el contador de ciclos seleccionados
     */
    function actualizarContadorSeleccionados() {
      contadorSeleccionados.textContent = state.ciclosSeleccionados.size
    }
  
    /**
     * Filtra los ciclos según el texto de búsqueda
     */
    function filtrarCiclos() {
      state.busqueda = buscarInput.value.toLowerCase()
  
      state.ciclosFiltrados = state.ciclos.filter((ciclo) => {
        return (
          ciclo.nombre_ciclo.toLowerCase().includes(state.busqueda) ||
          ciclo.descripcion.toLowerCase().includes(state.busqueda) ||
          ciclo.estado.toLowerCase().includes(state.busqueda) ||
          ciclo.id_ciclo.toLowerCase().includes(state.busqueda) ||
          (ciclo.novedades && ciclo.novedades.toLowerCase().includes(state.busqueda))
        )
      })
  
      // Resetear a la primera página
      state.paginaActual = 1
  
      // Aplicar ordenamiento si existe
      if (state.filtroActual) {
        ordenarCiclos(state.filtroActual, false)
      } else {
        calcularPaginacion()
        renderizarCiclos()
      }
  
      // Mostrar/ocultar el botón de limpiar búsqueda
      if (state.busqueda) {
        clearSearch.style.opacity = "1"
      } else {
        clearSearch.style.opacity = "0"
      }
    }
  
    /**
     * Ordena los ciclos según el criterio especificado
     * @param {string} criterio - Criterio de ordenamiento
     * @param {boolean} toggleOrden - Indica si se debe alternar el orden
     */
    function ordenarCiclos(criterio, toggleOrden = true) {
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
        case "id_ciclo":
          botonActivo = filtroId
          break
        case "nombre_ciclo":
          botonActivo = filtroNombre
          break
        case "estado":
          botonActivo = filtroEstado
          break
        case "fecha_plantacion":
          botonActivo = filtroFecha
          break
      }
  
      if (botonActivo) {
        botonActivo.classList.add("filter__button--active")
        botonActivo.classList.add(state.ordenAscendente ? "filter__button--asc" : "filter__button--desc")
      }
  
      // Ordenar los ciclos
      state.ciclosFiltrados.sort((a, b) => {
        let valorA, valorB
  
        switch (criterio) {
          case "id_ciclo":
            valorA = a.id_ciclo.toLowerCase()
            valorB = b.id_ciclo.toLowerCase()
            break
          case "nombre_ciclo":
            valorA = a.nombre_ciclo.toLowerCase()
            valorB = b.nombre_ciclo.toLowerCase()
            break
          case "estado":
            valorA = a.estado.toLowerCase()
            valorB = b.estado.toLowerCase()
            break
          case "fecha_plantacion":
            valorA = new Date(a.fecha_plantacion).getTime()
            valorB = new Date(b.fecha_plantacion).getTime()
            break
          default:
            valorA = a.id_ciclo.toLowerCase()
            valorB = b.id_ciclo.toLowerCase()
        }
  
        if (typeof valorA === "string" && typeof valorB === "string") {
          return state.ordenAscendente ? valorA.localeCompare(valorB) : valorB.localeCompare(valorA)
        } else {
          return state.ordenAscendente ? valorA - valorB : valorB - valorA
        }
      })
  
      calcularPaginacion()
      renderizarCiclos()
    }
  
    /**
     * Selecciona todos los ciclos filtrados
     */
    function seleccionarTodos() {
      state.ciclosFiltrados.forEach((ciclo) => {
        state.ciclosSeleccionados.add(ciclo.id_ciclo)
      })
      renderizarCiclos()
      mostrarNotificacion("Ciclos seleccionados", "Todos los ciclos han sido seleccionados", "success")
    }
  
    /**
     * Deselecciona todos los ciclos
     */
    function deseleccionarTodos() {
      state.ciclosSeleccionados.clear()
      renderizarCiclos()
      mostrarNotificacion("Selección limpiada", "Se ha limpiado la selección de ciclos", "info")
    }
  
    /**
     * Cambia a la página especificada
     * @param {number} pagina - Número de página
     */
    function cambiarPagina(pagina) {
      if (pagina < 1 || pagina > state.totalPaginas) return
  
      state.paginaActual = pagina
      calcularPaginacion()
      renderizarCiclos()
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

    function exportarCiclosExcel() {
      // Obtener los encabezados de las columnas del primer objeto (si existe)
      const headers = state.ciclos.length > 0 ? Object.keys(state.ciclos[0]) : [];
  
      // Crear el array de datos con los encabezados primero
      const data = [headers];
  
      // Agregar los datos de cada ciclo
      state.ciclos.forEach((ciclo) => {
          data.push(Object.values(ciclo));
      });
  
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.aoa_to_sheet(data);
  
      XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte de Ciclos de Cultivo");
  
      XLSX.writeFile(workbook, "reporte_ciclos_cultivo.xlsx");
  }
  })
  