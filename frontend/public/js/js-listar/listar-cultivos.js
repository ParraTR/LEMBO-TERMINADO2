document.addEventListener("DOMContentLoaded", () => {
    // Constantes para endpoints de API
    const API_BASE_URL = "http://localhost:5500"
  
    // Estado de la aplicación
    const state = {
      cultivos: [],
      cultivosFiltrados: [],
      cultivosSeleccionados: new Set(),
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
    const filtroTipo = document.getElementById("filtro-tipo")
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
      // Cargar cultivos
      cargarCultivos()
  
      // Configurar event listeners
      configurarEventListeners()
    }
  
    /**
     * Configura todos los event listeners de la aplicación
     */
    function configurarEventListeners() {
      // Búsqueda
      buscarInput.addEventListener("input", filtrarCultivos)
  
      clearSearch.addEventListener("click", () => {
        buscarInput.value = ""
        filtrarCultivos()
      })
  
      // Selección
      btnSeleccionarTodos.addEventListener("click", seleccionarTodos)
      btnDeseleccionarTodos.addEventListener("click", deseleccionarTodos)
  
      // Filtros
      filtroId.addEventListener("click", () => ordenarCultivos("id_cultivo"))
      filtroNombre.addEventListener("click", () => ordenarCultivos("nombre"))
      filtroTipo.addEventListener("click", () => ordenarCultivos("tipo"))
      filtroEstado.addEventListener("click", () => ordenarCultivos("estado"))
      filtroFecha.addEventListener("click", () => ordenarCultivos("fecha_siembra"))
  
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
     * Carga los cultivos desde el servidor
     */
    async function cargarCultivos() {
      try {
        const response = await fetch(`${API_BASE_URL}/cultivos`)
  
        if (!response.ok) {
          throw new Error("Error al obtener cultivos")
        }
  
        const data = await response.json()
        state.cultivos = data.results
        state.cultivosFiltrados = [...data.results]
  
        calcularPaginacion()
        renderizarCultivos()
      } catch (error) {
        console.error("Error al cargar cultivos:", error)
        mostrarNotificacion("Error", "No se pudieron cargar los cultivos. Intente nuevamente más tarde.", "error")
  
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
          id_cultivo: 1,
          nombre: "Tomate Cherry",
          descripcion: "Variedad de tomate cherry de alto rendimiento adaptada al clima local",
          tipo: "hortaliza",
          fecha_siembra: "2023-04-10",
          fecha_cosecha_estimada: "2023-06-15",
          estado: "crecimiento",
          area: 120,
          ubicacion: "Invernadero 2",
          responsable: "Juan Pérez",
          rendimiento_esperado: 480,
          rendimiento_actual: 0,
          observaciones: "Crecimiento normal. Se observó ligero amarillamiento en algunas hojas.",
          fecha_creacion: "2023-04-05T09:15:00",
        },
        {
          id_cultivo: 2,
          nombre: "Lechuga Romana",
          descripcion: "Cultivo de lechuga romana orgánica",
          tipo: "hortaliza",
          fecha_siembra: "2023-03-15",
          fecha_cosecha_estimada: "2023-05-01",
          estado: "cosecha",
          area: 80,
          ubicacion: "Parcela Norte",
          responsable: "María Rodríguez",
          rendimiento_esperado: 320,
          rendimiento_actual: 300,
          observaciones: "Excelente desarrollo. Lista para cosechar.",
          fecha_creacion: "2023-03-10T11:30:00",
        },
        {
          id_cultivo: 3,
          nombre: "Maíz Dulce",
          descripcion: "Cultivo de maíz dulce variedad Silver Queen",
          tipo: "cereal",
          fecha_siembra: "2023-02-20",
          fecha_cosecha_estimada: "2023-06-20",
          estado: "floracion",
          area: 500,
          ubicacion: "Campo Este",
          responsable: "Carlos Gómez",
          rendimiento_esperado: 2500,
          rendimiento_actual: 0,
          observaciones: "Desarrollo normal. Se aplicó fertilizante el 15/04.",
          fecha_creacion: "2023-02-15T08:45:00",
        },
        {
          id_cultivo: 4,
          nombre: "Fresa Albión",
          descripcion: "Cultivo de fresa variedad Albión en sistema hidropónico",
          tipo: "frutal",
          fecha_siembra: "2023-01-10",
          fecha_cosecha_estimada: "2023-04-15",
          estado: "cosechado",
          area: 60,
          ubicacion: "Invernadero 1",
          responsable: "Ana Martínez",
          rendimiento_esperado: 240,
          rendimiento_actual: 255,
          observaciones: "Rendimiento superior al esperado. Excelente calidad.",
          fecha_creacion: "2023-01-05T14:20:00",
        },
        {
          id_cultivo: 5,
          nombre: "Zanahoria Nantes",
          descripcion: "Cultivo de zanahoria variedad Nantes",
          tipo: "hortaliza",
          fecha_siembra: "2023-03-01",
          fecha_cosecha_estimada: "2023-05-30",
          estado: "maduracion",
          area: 150,
          ubicacion: "Parcela Sur",
          responsable: "Pedro Sánchez",
          rendimiento_esperado: 750,
          rendimiento_actual: 0,
          observaciones: "Desarrollo adecuado. Se realizó control de malezas el 10/04.",
          fecha_creacion: "2023-02-25T10:15:00",
        },
        {
          id_cultivo: 6,
          nombre: "Papa Spunta",
          descripcion: "Cultivo de papa variedad Spunta",
          tipo: "tuberculo",
          fecha_siembra: "2023-02-05",
          fecha_cosecha_estimada: "2023-05-15",
          estado: "maduracion",
          area: 300,
          ubicacion: "Campo Oeste",
          responsable: "Laura Díaz",
          rendimiento_esperado: 1800,
          rendimiento_actual: 0,
          observaciones: "Buen desarrollo. Se aplicó tratamiento preventivo contra tizón tardío.",
          fecha_creacion: "2023-01-30T09:45:00",
        },
      ]
  
      state.cultivos = datosEjemplo
      state.cultivosFiltrados = [...datosEjemplo]
  
      calcularPaginacion()
      renderizarCultivos()
    }
  
    /**
     * Calcula la paginación basada en los cultivos filtrados
     */
    function calcularPaginacion() {
      state.totalPaginas = Math.ceil(state.cultivosFiltrados.length / state.elementosPorPagina)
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
     * Renderiza los cultivos en la interfaz
     */
    function renderizarCultivos() {
      cardsContainer.innerHTML = ""
  
      if (state.cultivosFiltrados.length === 0) {
        mostrarEstadoVacio()
        return
      }
  
      // Obtener los cultivos para la página actual
      const inicio = (state.paginaActual - 1) * state.elementosPorPagina
      const fin = inicio + state.elementosPorPagina
      const cultivosPagina = state.cultivosFiltrados.slice(inicio, fin)
  
      cultivosPagina.forEach((cultivo) => {
        // Clonar el template
        console.log(cultivo)
        const card = document.importNode(cardTemplate.content, true).querySelector(".cultivo-card")
  
        // Añadir clase si el cultivo está seleccionado
        if (state.cultivosSeleccionados.has(cultivo.id_cultivo)) {
          card.classList.add("cultivo-card--selected")
        }
  
        // Configurar el icono según el tipo de cultivo
        const iconoElement = card.querySelector(".cultivo-card__icon-img")
        switch (cultivo.tipo) {
          case "frutal":
            iconoElement.className = "fas fa-apple-alt cultivo-card__icon-img cultivo-card__icon-img--frutal"
            break
          case "hortaliza":
            iconoElement.className = "fas fa-carrot cultivo-card__icon-img cultivo-card__icon-img--hortaliza"
            break
          case "cereal":
            iconoElement.className = "fas fa-wheat cultivo-card__icon-img cultivo-card__icon-img--cereal"
            break
          case "leguminosa":
            iconoElement.className = "fas fa-seedling cultivo-card__icon-img cultivo-card__icon-img--leguminosa"
            break
          case "tuberculo":
            iconoElement.className = "fas fa-circle cultivo-card__icon-img cultivo-card__icon-img--tuberculo"
            break
          default:
            iconoElement.className = "fas fa-leaf cultivo-card__icon-img cultivo-card__icon-img--otro"
        }
  
        // Llenar los datos de la tarjeta
        card.querySelector(".cultivo-card__name").textContent = cultivo.nombre
  
        // Configurar el tipo
        const tipoElement = card.querySelector(".cultivo-card__type")
        tipoElement.textContent = capitalizarPrimeraLetra(cultivo.tipo)
        tipoElement.classList.add(`cultivo-card__type--${cultivo.tipo}`)
  
        // Configurar el estado
        const estadoElement = card.querySelector(".cultivo-card__status")
        const estadoTexto = cultivo.clima_ideal
        estadoElement.textContent = estadoTexto
        estadoElement.classList.add(`cultivo-card__status--cosecha`)
  
        // Información adicional
        card.querySelector(".cultivo-card__id").textContent = `ID: ${cultivo.id_cultivo}`
        card.querySelector(".cultivo-card__location").textContent = `descripcion: ${cultivo.descripcion}`
  
        // Formatear fechas
        const fechaSiembra = new Date(cultivo.fecha_plantacion)
        const fechaCosecha = new Date(cultivo.fecha_cosecha)
  
        const fechaSiembraFormateada = fechaSiembra.toLocaleDateString("es-ES", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
  
        const fechaCosechaFormateada = fechaCosecha.toLocaleDateString("es-ES", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
  
        card.querySelector(".cultivo-card__dates").textContent =
          `Siembra: ${fechaSiembraFormateada} | Cosecha est.: ${fechaCosechaFormateada}`
        card.querySelector(".cultivo-card__responsible").textContent = `Tipo de suelo: ${cultivo.tipo_suelo}`
  
  
        // Configurar el checkbox
        const checkbox = card.querySelector(".checkbox__input")
        checkbox.dataset.id = cultivo.id_cultivo
        checkbox.checked = state.cultivosSeleccionados.has(cultivo.id_cultivo)
  
        // Configurar los botones de acción
        const btnEditar = card.querySelector(".btn-edit")
        btnEditar.dataset.id = cultivo.id_cultivo
  
        cardsContainer.appendChild(card)
      })
  
      // Actualizar contador de seleccionados
      actualizarContadorSeleccionados()
  
      // Añadir event listeners a los elementos generados
      agregarEventListeners()
    }

    /**
     * Muestra un estado vacío cuando no hay cultivos
     */
    function mostrarEstadoVacio() {
      const emptyState = document.createElement("div")
      emptyState.className = "empty-state"
      emptyState.innerHTML = `
              <i class="fas fa-search empty-state__icon"></i>
              <h3 class="empty-state__title">No se encontraron cultivos</h3>
              <p class="empty-state__message">No hay cultivos que coincidan con tu búsqueda. Intenta con otros términos o criterios de filtrado.</p>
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
          state.cultivosFiltrados = [...state.cultivos]
  
          // Resetear los botones de filtro
          document.querySelectorAll(".filter__button").forEach((btn) => {
            btn.classList.remove("filter__button--active", "filter__button--asc", "filter__button--desc")
          })
  
          calcularPaginacion()
          renderizarCultivos()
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
          const cultivoId = Number.parseInt(e.target.dataset.id)
          const card = e.target.closest(".cultivo-card")
  
          if (e.target.checked) {
            state.cultivosSeleccionados.add(cultivoId)
            card.classList.add("cultivo-card--selected")
          } else {
            state.cultivosSeleccionados.delete(cultivoId)
            card.classList.remove("cultivo-card--selected")
          }
  
          actualizarContadorSeleccionados()
        })
      })
  
      // Event listeners para botones de editar
      document.querySelectorAll(".btn-edit").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const cultivoId = e.target.closest(".btn-edit").dataset.id
          window.location.href = `actualizar-cultivos.html?id=${cultivoId}`
        })
      })
    }
  
    /**
     * Actualiza el contador de cultivos seleccionados
     */
    function actualizarContadorSeleccionados() {
      contadorSeleccionados.textContent = state.cultivosSeleccionados.size
    }
  
    /**
     * Filtra los cultivos según el texto de búsqueda
     */
    function filtrarCultivos() {
      state.busqueda = buscarInput.value.toLowerCase()
  
      state.cultivosFiltrados = state.cultivos.filter((cultivo) => {
        return (
          cultivo.nombre.toLowerCase().includes(state.busqueda) ||
          cultivo.tipo.toLowerCase().includes(state.busqueda) ||
          cultivo.estado.toLowerCase().includes(state.busqueda) ||
          cultivo.ubicacion.toLowerCase().includes(state.busqueda) ||
          cultivo.responsable.toLowerCase().includes(state.busqueda) ||
          cultivo.descripcion.toLowerCase().includes(state.busqueda) ||
          cultivo.id_cultivo.toString().includes(state.busqueda)
        )
      })
  
      // Resetear a la primera página
      state.paginaActual = 1
  
      // Aplicar ordenamiento si existe
      if (state.filtroActual) {
        ordenarCultivos(state.filtroActual, false)
      } else {
        calcularPaginacion()
        renderizarCultivos()
      }
  
      // Mostrar/ocultar el botón de limpiar búsqueda
      if (state.busqueda) {
        clearSearch.style.opacity = "1"
      } else {
        clearSearch.style.opacity = "0"
      }
    }
  
    /**
     * Ordena los cultivos según el criterio especificado
     * @param {string} criterio - Criterio de ordenamiento
     * @param {boolean} toggleOrden - Indica si se debe alternar el orden
     */
    function ordenarCultivos(criterio, toggleOrden = true) {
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
        case "id_cultivo":
          botonActivo = filtroId
          break
        case "nombre":
          botonActivo = filtroNombre
          break
        case "tipo":
          botonActivo = filtroTipo
          break
        case "estado":
          botonActivo = filtroEstado
          break
        case "fecha_siembra":
          botonActivo = filtroFecha
          break
      }
  
      if (botonActivo) {
        botonActivo.classList.add("filter__button--active")
        botonActivo.classList.add(state.ordenAscendente ? "filter__button--asc" : "filter__button--desc")
      }
  
      // Ordenar los cultivos
      state.cultivosFiltrados.sort((a, b) => {
        let valorA, valorB
  
        switch (criterio) {
          case "id_cultivo":
            valorA = a.id_cultivo
            valorB = b.id_cultivo
            break
          case "nombre":
            valorA = a.nombre.toLowerCase()
            valorB = b.nombre.toLowerCase()
            break
          case "tipo":
            valorA = a.tipo.toLowerCase()
            valorB = b.tipo.toLowerCase()
            break
          case "estado":
            valorA = a.estado.toLowerCase()
            valorB = b.estado.toLowerCase()
            break
          case "fecha_siembra":
            valorA = new Date(a.fecha_siembra).getTime()
            valorB = new Date(b.fecha_siembra).getTime()
            break
          default:
            valorA = a.id_cultivo
            valorB = b.id_cultivo
        }
  
        if (typeof valorA === "string" && typeof valorB === "string") {
          return state.ordenAscendente ? valorA.localeCompare(valorB) : valorB.localeCompare(valorA)
        } else {
          return state.ordenAscendente ? valorA - valorB : valorB - valorA
        }
      })
  
      calcularPaginacion()
      renderizarCultivos()
    }
  
    /**
     * Selecciona todos los cultivos filtrados
     */
    function seleccionarTodos() {
      state.cultivosFiltrados.forEach((cultivo) => {
        state.cultivosSeleccionados.add(cultivo.id_cultivo)
      })
      renderizarCultivos()
      mostrarNotificacion("Cultivos seleccionados", "Todos los cultivos han sido seleccionados", "success")
    }
  
    /**
     * Deselecciona todos los cultivos
     */
    function deseleccionarTodos() {
      state.cultivosSeleccionados.clear()
      renderizarCultivos()
      mostrarNotificacion("Selección limpiada", "Se ha limpiado la selección de cultivos", "info")
    }
  
    /**
     * Cambia a la página especificada
     * @param {number} pagina - Número de página
     */
    function cambiarPagina(pagina) {
      if (pagina < 1 || pagina > state.totalPaginas) return
  
      state.paginaActual = pagina
      calcularPaginacion()
      renderizarCultivos()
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
  
    /**
     * Capitaliza la primera letra de una cadena
     * @param {string} texto - Texto a capitalizar
     * @returns {string} - Texto con la primera letra en mayúscula
     */
    function capitalizarPrimeraLetra(texto) {
      if (!texto) return ""
      return texto.charAt(0).toUpperCase() + texto.slice(1)
    }

    generarReporteContainer.addEventListener("click", () => {
        // Obtener los encabezados de las columnas del primer objeto (si existe)
        const headers = state.cultivos.length > 0 ? Object.keys(state.cultivos[0]) : [];

        // Crear el array de datos con los encabezados primero
        const data = [headers];

        // Agregar los datos de cada cultivo
        state.cultivos.forEach((cultivo) => {
            data.push(Object.values(cultivo));
        });

        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.aoa_to_sheet(data);

        XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte de Cultivos");

        XLSX.writeFile(workbook, "reporte_cultivos.xlsx");
    });
  })
  