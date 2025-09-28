document.addEventListener("DOMContentLoaded", () => {
    // Constantes para endpoints de API
    const API_BASE_URL = "http://localhost:5500"
  
    // Obtener el ID de la producción de la URL
    const urlParams = new URLSearchParams(window.location.search)
    const produccionId = urlParams.get("id")
  
    // Verificar que existe un ID válido
    if (!produccionId) {
      mostrarNotificacion("Error", "No se ha especificado un ID de producción válido", "error")
      setTimeout(() => {
        window.location.href = "listar-producciones.html"
      }, 3000)
      return
    }
  
    // Referencias a elementos del DOM
    const produccionForm = document.getElementById("produccion-form")
    const profileImage = document.getElementById("profile-image")
    const profileImageContainer = document.getElementById("profile-image-container")
    const btnUploadImage = document.getElementById("btn-upload-image")
    const btnRemoveImage = document.getElementById("btn-remove-image")
    const imageUpload = document.getElementById("image-upload")
    const btnCancel = document.getElementById("btn-cancel")
    const btnSave = document.getElementById("btn-save")
  
    // Elementos de información de perfil
    const produccionName = document.getElementById("produccion-name")
    const produccionCultivo = document.getElementById("produccion-cultivo")
    const produccionCiclo = document.getElementById("produccion-ciclo")
    const produccionIdDisplay = document.getElementById("produccion-id")
    const fechaInicioDisplay = document.getElementById("fecha-inicio")
    const fechaFinDisplay = document.getElementById("fecha-fin")
    const inversionDisplay = document.getElementById("inversion-display")
    const metaDisplay = document.getElementById("meta-display")
  
    // Elementos del formulario para selects
    const cultivoIdSelect = document.getElementById("cultivo_id")
    const idCicloSelect = document.getElementById("id_ciclo")
    const idResponsableSelect = document.getElementById("id_responsable")
  
    // Variables para almacenar datos
    let produccionData = null
    let hasImageChanged = false
    let newImageFile = null
    let removeCurrentImage = false
  
    // Datos para selects
    let cultivos = []
    let ciclos = []
    let usuarios = []
  
    // Cargar datos de la producción
    cargarDatosProduccion()
  
    // Event Listeners
  
    // Manejo de imagen de la producción
    profileImageContainer.addEventListener("click", () => {
      imageUpload.click()
    })
  
    btnUploadImage.addEventListener("click", () => {
      imageUpload.click()
    })
  
    imageUpload.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0]
  
        // Validar que sea una imagen
        if (!file.type.match("image.*")) {
          mostrarNotificacion("Error", "El archivo seleccionado no es una imagen válida", "error")
          return
        }
  
        // Validar tamaño (máximo 2MB)
        if (file.size > 2 * 1024 * 1024) {
          mostrarNotificacion("Error", "La imagen no debe superar los 2MB", "error")
          return
        }
  
        const reader = new FileReader()
  
        reader.onload = (e) => {
          profileImage.src = e.target.result
          hasImageChanged = true
          newImageFile = file
          removeCurrentImage = false
        }
  
        reader.readAsDataURL(file)
      }
    })
  
    btnRemoveImage.addEventListener("click", () => {
      profileImage.src = "placeholder.svg"
      hasImageChanged = true
      newImageFile = null
      removeCurrentImage = true
      imageUpload.value = ""
    })
  
    // Botones de acción
    btnCancel.addEventListener("click", () => {
      window.location.href = "listar-producciones.html"
    })
  
    // Actualizar valores financieros en tiempo real
    document.getElementById("meta").addEventListener("input", actualizarValoresFinancieros)
    document.getElementById("inversion").addEventListener("input", actualizarValoresFinancieros)
  
    // Envío del formulario
    produccionForm.addEventListener("submit", async (e) => {
      e.preventDefault()
  
      if (validarFormulario()) {
        // Deshabilitar el botón de guardar para evitar múltiples envíos
        btnSave.disabled = true
        btnSave.innerHTML =
          '<i class="fas fa-spinner fa-spin button__icon"></i><span class="button__text">Guardando...</span>'
  
        try {
          await guardarCambios()
          // Redirigir a la lista de producciones después de guardar exitosamente
          setTimeout(() => {
            window.location.href = "listar-producciones.html"
          }, 2000)
        } catch (error) {
          console.error("Error al guardar cambios:", error)
          // Reactivar el botón de guardar en caso de error
          btnSave.disabled = false
          btnSave.innerHTML = '<i class="fas fa-save button__icon"></i><span class="button__text">Guardar cambios</span>'
        }
      }
    })
  
    // Funciones
  
    /**
     * Carga los datos de la producción desde el servidor
     */
    async function cargarDatosProduccion() {
      try {
        // Cargar datos de cultivos, ciclos y usuarios para los selects
        await cargarDatosSelects()
  
        // Cargar datos de la producción
        const response = await fetch(`${API_BASE_URL}/producciones/${produccionId}`)
        console.log(response);
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.mensaje || "Error al obtener datos de la producción")
        }
        
        produccionData = await response.json()
  
        // Llenar el formulario con los datos
        
        llenarFormulario(produccionData)
        // Actualizar la información del perfil
        actualizarInfoPerfil(produccionData)
        console.log(produccionData);
      } catch (error) {
        console.error("Error al cargar datos de la producción:", error)
  
        // Para fines de demostración, cargar datos de ejemplo si falla la petición
        cargarDatosEjemplo()
  
        mostrarNotificacion("Advertencia", "Se están mostrando datos de ejemplo", "warning")
      }
    }
  
    /**
     * Carga los datos para los selects (cultivos, ciclos, usuarios)
     */
    async function cargarDatosSelects() {
      try {
        // Cargar cultivos
        const cultivosResponse = await fetch(`${API_BASE_URL}/cultivos`)
        if (cultivosResponse.ok) {
          const cultivosData = await cultivosResponse.json()
          cultivos = cultivosData.results
          llenarSelectCultivos()
        }
  
        // Cargar ciclos
        const ciclosResponse = await fetch(`${API_BASE_URL}/ciclo-cultivo`)
        if (ciclosResponse.ok) {
          const ciclosData = await ciclosResponse.json()
          ciclos = ciclosData.results
          llenarSelectCiclos()
        }
  
        // Cargar usuarios
        const usuariosResponse = await fetch(`${API_BASE_URL}/usuario`)
        if (usuariosResponse.ok) {
          const usuariosData = await usuariosResponse.json()
          usuarios = usuariosData.results
          llenarSelectUsuarios()
        }
      } catch (error) {
        console.error("Error al cargar datos para selects:", error)
        // Usar datos de ejemplo
        cultivos = [
          { id_cultivo: 1, nombre: "Tomate" },
          { id_cultivo: 2, nombre: "Lechuga" },
          { id_cultivo: 3, nombre: "Maíz" },
          { id_cultivo: 4, nombre: "Fresa" },
          { id_cultivo: 5, nombre: "Zanahoria" },
        ]
  
        ciclos = [
          { id_ciclo: "CICLO-001", nombre_ciclo: "Ciclo de Tomates Primavera 2023" },
          { id_ciclo: "CICLO-002", nombre_ciclo: "Ciclo de Maíz Verano 2023" },
          { id_ciclo: "CICLO-003", nombre_ciclo: "Ciclo de Lechuga Otoño 2022" },
        ]
  
        usuarios = [
          { id_usuario: 1, nombre: "Juan Pérez" },
          { id_usuario: 2, nombre: "María Rodríguez" },
          { id_usuario: 3, nombre: "Carlos Gómez" },
        ]
  
        llenarSelectCultivos()
        llenarSelectCiclos()
        llenarSelectUsuarios()
      }
    }
  
    /**
     * Llena el select de cultivos
     */
    function llenarSelectCultivos() {
      cultivoIdSelect.innerHTML = '<option value="">Seleccionar cultivo</option>'
      cultivos.forEach((cultivo) => {
        const option = document.createElement("option")
        option.value = cultivo.id_cultivo
        option.textContent = cultivo.nombre
        cultivoIdSelect.appendChild(option)
      })
    }
  
    /**
     * Llena el select de ciclos
     */
    function llenarSelectCiclos() {
      idCicloSelect.innerHTML = '<option value="">Seleccionar ciclo</option>'
      ciclos.forEach((ciclo) => {
        const option = document.createElement("option")
        option.value = ciclo.id_ciclo
        option.textContent = ciclo.nombre_ciclo
        idCicloSelect.appendChild(option)
      })
    }
  
    /**
     * Llena el select de usuarios
     */
    function llenarSelectUsuarios() {
      idResponsableSelect.innerHTML = '<option value="">Seleccionar responsable</option>'
      usuarios.forEach((usuario) => {
        const option = document.createElement("option")
        option.value = usuario.id_usuario
        option.textContent = usuario.nombre
        idResponsableSelect.appendChild(option)
      })
    }
  
    /**
     * Carga datos de ejemplo para demostración
     */
    function cargarDatosEjemplo() {
      const datoEjemplo = {
        id_produccion: produccionId || "PROD-001",
        nombre: "Producción de Tomates Orgánicos",
        cultivo_id: 1,
        fecha_inicio: "2023-03-15",
        meta: 5000.0,
        responsable_general: "Juan Pérez",
        id_responsable: 1,
        id_ciclo: "CICLO-001",
        fecha_fin: "2023-07-30",
        inversion: 2500.0,
        imagen: null,
      }
  
      produccionData = datoEjemplo
  
      // Llenar el formulario con los datos de ejemplo
      llenarFormulario(produccionData)
  
      // Actualizar la información del perfil
      actualizarInfoPerfil(produccionData)
    }
  
    /**
     * Llena el formulario con los datos de la producción
     * @param {Object} data - Datos de la producción
     */
    function llenarFormulario(data) {
      document.getElementById("id_produccion").value = data.id_produccion || ""
      document.getElementById("nombre").value = data.nombre || ""
      document.getElementById("cultivo_id").value = data.cultivo_id || ""
      document.getElementById("id_ciclo").value = data.id_ciclo || ""
      document.getElementById("fecha_inicio").value = formatearFechaInput(data.fecha_inicio) || ""
      document.getElementById("fecha_fin").value = formatearFechaInput(data.fecha_fin) || ""
      document.getElementById("responsable_general").value = data.responsable_general || ""
      document.getElementById("id_responsable").value = data.id_responsable || ""
      document.getElementById("meta").value = data.meta || ""
      document.getElementById("inversion").value = data.inversion || ""
  
      // Imagen de la producción
      if (data.imagen) {
        profileImage.src = data.imagen
      } else {
        profileImage.src = "placeholder.svg"
      }
    }
  
    /**
     * Actualiza la información visual del perfil de la producción
     * @param {Object} data - Datos de la producción
     */
    function actualizarInfoPerfil(data) {
      produccionName.textContent = data.nombre || "Producción"
  
      // Mostrar información del cultivo
      const cultivo = cultivos.find((c) => c.id_cultivo == data.cultivo_id)
      produccionCultivo.textContent = cultivo ? cultivo.nombre : `Cultivo ID: ${data.cultivo_id}`
  
      // Mostrar información del ciclo
      const ciclo = ciclos.find((c) => c.id_ciclo === data.id_ciclo)
      produccionCiclo.textContent = ciclo ? ciclo.nombre_ciclo : data.id_ciclo
  
      produccionIdDisplay.textContent = `ID: ${data.id_produccion || "N/A"}`
  
      // Formatear y mostrar fechas
      const fechaInicio = data.fecha_inicio ? new Date(data.fecha_inicio) : null
      const fechaFin = data.fecha_fin ? new Date(data.fecha_fin) : null
  
      if (fechaInicio) {
        const fechaInicioFormateada = fechaInicio.toLocaleDateString("es-ES", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
        fechaInicioDisplay.textContent = `Inicio: ${fechaInicioFormateada}`
      } else {
        fechaInicioDisplay.textContent = "Inicio: No especificado"
      }
  
      if (fechaFin) {
        const fechaFinFormateada = fechaFin.toLocaleDateString("es-ES", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
        fechaFinDisplay.textContent = `Fin: ${fechaFinFormateada}`
      } else {
        fechaFinDisplay.textContent = "Fin: No especificado"
      }
  
      // Formatear y mostrar valores financieros
      const inversionFormateada = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "USD",
      }).format(data.inversion || 0)
  
      const metaFormateada = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "USD",
      }).format(data.meta || 0)
  
      inversionDisplay.textContent = inversionFormateada
      metaDisplay.textContent = metaFormateada
    }
  
    /**
     * Actualiza los valores financieros en tiempo real
     */
    function actualizarValoresFinancieros() {
      const inversion = Number.parseFloat(document.getElementById("inversion").value) || 0
      const meta = Number.parseFloat(document.getElementById("meta").value) || 0
  
      const inversionFormateada = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "USD",
      }).format(inversion)
  
      const metaFormateada = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "USD",
      }).format(meta)
  
      inversionDisplay.textContent = inversionFormateada
      metaDisplay.textContent = metaFormateada
    }
  
    /**
     * Valida el formulario antes de enviar
     * @returns {boolean} - Indica si el formulario es válido
     */
    function validarFormulario() {
      // Validar campos requeridos
      const camposRequeridos = [
        "id_produccion",
        "nombre",
        "cultivo_id",
        "id_ciclo",
        "fecha_inicio",
        "responsable_general",
        "id_responsable",
        "meta",
        "inversion",
      ]
  
      for (const campo of camposRequeridos) {
        const elemento = document.getElementById(campo)
        if (!elemento.value.trim()) {
          mostrarNotificacion("Error", `El campo ${campo.replace(/_/g, " ")} es obligatorio`, "error")
          elemento.focus()
          return false
        }
      }
  
      // Validar que la fecha de fin sea posterior a la fecha de inicio si está definida
      const fechaInicio = new Date(document.getElementById("fecha_inicio").value)
      const fechaFinInput = document.getElementById("fecha_fin").value
  
      if (fechaFinInput) {
        const fechaFin = new Date(fechaFinInput)
        if (fechaFin < fechaInicio) {
          mostrarNotificacion("Error", "La fecha de fin debe ser posterior a la fecha de inicio", "error")
          document.getElementById("fecha_fin").focus()
          return false
        }
      }
  
      // Validar que los valores numéricos sean positivos
      const meta = Number.parseFloat(document.getElementById("meta").value)
      const inversion = Number.parseFloat(document.getElementById("inversion").value)
  
      if (meta <= 0) {
        mostrarNotificacion("Error", "La meta debe ser un valor positivo", "error")
        document.getElementById("meta").focus()
        return false
      }
  
      if (inversion <= 0) {
        mostrarNotificacion("Error", "La inversión debe ser un valor positivo", "error")
        document.getElementById("inversion").focus()
        return false
      }
  
      return true
    }
  
    /**
     * Guarda los cambios de la producción en el servidor
     */
    async function guardarCambios() {
      try {
        // Recopilar datos del formulario como un objeto
        const datos = {
          id_produccion: document.getElementById("id_produccion").value,
          nombre: document.getElementById("nombre").value,
          cultivo_id: Number.parseInt(document.getElementById("cultivo_id").value),
          fecha_inicio: document.getElementById("fecha_inicio").value,
          meta: Number.parseFloat(document.getElementById("meta").value),
          responsable_general: document.getElementById("responsable_general").value,
          id_responsable: Number.parseInt(document.getElementById("id_responsable").value),
          id_ciclo: document.getElementById("id_ciclo").value,
          fecha_fin: document.getElementById("fecha_fin").value || null,
          inversion: Number.parseFloat(document.getElementById("inversion").value),
          imagen: "nueva_imagen.jpg", // Esto se manejaría con una carga real de imagen
        }
  
        // Aquí se enviarían los datos al servidor
        const response = await fetch(`${API_BASE_URL}/producciones/${produccionId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(datos),
        })
  
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.message || "Error al actualizar los datos de la producción")
        }
  
        const responseData = await response.json()
  
        mostrarNotificacion("Éxito", "Los datos de la producción han sido actualizados correctamente", "success")
  
        if (responseData.produccion) {
          produccionData = responseData.produccion
        }
      } catch (error) {
        console.error("Error al guardar cambios:", error)
        mostrarNotificacion("Error", error.message || "No se pudieron guardar los cambios", "error")
        throw error
      }
    }
  
    /**
     * Formatea una fecha para el input type="date"
     * @param {string} dateString - Fecha en formato string
     * @returns {string} - Fecha formateada YYYY-MM-DD
     */
    function formatearFechaInput(dateString) {
      if (!dateString) return ""
  
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return ""
  
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, "0")
      const day = String(date.getDate()).padStart(2, "0")
  
      return `${year}-${month}-${day}`
    }
  
    /**
     * Muestra una notificación al usuario
     * @param {string} titulo - Título de la notificación
     * @param {string} mensaje - Mensaje de la notificación
     * @param {string} tipo - Tipo de notificación (success, error, warning, info)
     */
    function mostrarNotificacion(titulo, mensaje, tipo = "info") {
      const notificationsContainer = document.getElementById("notifications-container")
  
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
  })
  