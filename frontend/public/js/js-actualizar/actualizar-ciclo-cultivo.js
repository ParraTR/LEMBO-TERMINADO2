document.addEventListener("DOMContentLoaded", () => {
    // Constantes para endpoints de API
    const API_BASE_URL = "http://localhost:5500"
  
    // Obtener el ID del ciclo de la URL
    const urlParams = new URLSearchParams(window.location.search)
    const cicloId = urlParams.get("id")
  
    // Verificar que existe un ID válido
    if (!cicloId) {
      mostrarNotificacion("Error", "No se ha especificado un ID de ciclo válido", "error")
      setTimeout(() => {
        window.location.href = "listar-ciclo-cultivos.html"
      }, 3000)
      return
    }
  
    // Referencias a elementos del DOM
    const cicloForm = document.getElementById("ciclo-form")
    const profileImage = document.getElementById("profile-image")
    const profileImageContainer = document.getElementById("profile-image-container")
    const btnUploadImage = document.getElementById("btn-upload-image")
    const btnRemoveImage = document.getElementById("btn-remove-image")
    const imageUpload = document.getElementById("image-upload")
    const btnCancel = document.getElementById("btn-cancel")
    const btnSave = document.getElementById("btn-save")
  
    // Elementos de información de perfil
    const cicloName = document.getElementById("ciclo-name")
    const cicloStatus = document.getElementById("ciclo-status")
    const cicloIdDisplay = document.getElementById("ciclo-id")
    const fechaPlantacionDisplay = document.getElementById("fecha-plantacion")
    const fechaCosechaDisplay = document.getElementById("fecha-cosecha")
  
    // Variables para almacenar datos
    let cicloData = null
    let hasImageChanged = false
    let newImageFile = null
    let removeCurrentImage = false
  
    // Cargar datos del ciclo
    cargarDatosCiclo()
  
    // Event Listeners
  
    // Manejo de imagen del ciclo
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
      window.location.href = "listar-ciclo-cultivos.html"
    })
  
    // Envío del formulario
    cicloForm.addEventListener("submit", async (e) => {
      e.preventDefault()
  
      if (validarFormulario()) {
        // Deshabilitar el botón de guardar para evitar múltiples envíos
        btnSave.disabled = true
        btnSave.innerHTML =
          '<i class="fas fa-spinner fa-spin button__icon"></i><span class="button__text">Guardando...</span>'
  
        try {
          await guardarCambios()
          // Redirigir a la lista de ciclos después de guardar exitosamente
          setTimeout(() => {
            window.location.href = "listar-ciclo-cultivos.html"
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
     * Carga los datos del ciclo desde el servidor
     */
    async function cargarDatosCiclo() {
      try {
        const response = await fetch(`${API_BASE_URL}/ciclo-cultivo/${cicloId}`)
        console.log("Response:", response)
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.mensaje || "Error al obtener datos del ciclo")
        }
  
        cicloData = await response.json()
        console.log("Ciclo Data:", cicloData)
  
        // Llenar el formulario con los datos
        llenarFormulario(cicloData.ciclo_cultivo)
  
        // Actualizar la información del perfil
        actualizarInfoPerfil(cicloData.ciclo_cultivo)
      } catch (error) {
        console.error("Error al cargar datos del ciclo:", error)
  
        // Para fines de demostración, cargar datos de ejemplo si falla la petición
        cargarDatosEjemplo()
  
        mostrarNotificacion("Advertencia", "Se están mostrando datos de ejemplo", "warning")
      }
    }
  
    /**
     * Carga datos de ejemplo para demostración
     */
    function cargarDatosEjemplo() {
      const datoEjemplo = {
        id_ciclo: cicloId || "CICLO-001",
        nombre_ciclo: "Ciclo de Tomates Primavera 2023",
        descripcion: "Ciclo de cultivo de tomates para la temporada de primavera",
        novedades: "Se observó un crecimiento acelerado debido a las condiciones climáticas favorables",
        fecha_plantacion: "2023-03-15",
        fecha_cosecha: "2023-06-20",
        estado: "Habilitado",
        fecha_creacion: "2023-02-28T10:15:00",
        imagen: null,
      }
  
      cicloData = datoEjemplo
  
      // Llenar el formulario con los datos de ejemplo
      llenarFormulario(cicloData)
  
      // Actualizar la información del perfil
      actualizarInfoPerfil(cicloData)
    }
  
    /**
     * Llena el formulario con los datos del ciclo
     * @param {Object} data - Datos del ciclo
     */
    function llenarFormulario(data) {
      document.getElementById("id_ciclo").value = data.id_ciclo || ""
      document.getElementById("nombre_ciclo").value = data.nombre_ciclo || ""
      document.getElementById("fecha_plantacion").value = formatearFechaInput(data.fecha_plantacion) || ""
      document.getElementById("fecha_cosecha").value = formatearFechaInput(data.fecha_cosecha) || ""
      document.getElementById("estado").value = data.estado || ""
      document.getElementById("descripcion").value = data.descripcion || ""
      document.getElementById("novedades").value = data.novedades || ""
  
      // Imagen del ciclo
      if (data.imagen) {
        profileImage.src = data.imagen
      } else {
        profileImage.src = "placeholder.svg"
      }
    }
  
    /**
     * Actualiza la información visual del perfil del ciclo
     * @param {Object} data - Datos del ciclo
     */
    function actualizarInfoPerfil(data) {
      cicloName.textContent = data.nombre_ciclo || "Ciclo de Cultivo"
  
      // Mostrar estado con clase correspondiente
      cicloStatus.textContent = data.estado || "No especificado"
      cicloStatus.className = "profile-info__status"
      if (data.estado) {
        cicloStatus.classList.add(`profile-info__status--${data.estado.toLowerCase()}`)
      }
  
      cicloIdDisplay.textContent = `ID: ${data.id_ciclo || "N/A"}`
  
      // Formatear y mostrar fechas
      const fechaPlantacion = data.fecha_plantacion ? new Date(data.fecha_plantacion) : null
      const fechaCosecha = data.fecha_cosecha ? new Date(data.fecha_cosecha) : null
  
      if (fechaPlantacion) {
        const fechaPlantacionFormateada = fechaPlantacion.toLocaleDateString("es-ES", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
        fechaPlantacionDisplay.textContent = `Plantación: ${fechaPlantacionFormateada}`
      } else {
        fechaPlantacionDisplay.textContent = "Plantación: No especificada"
      }
  
      if (fechaCosecha) {
        const fechaCosechaFormateada = fechaCosecha.toLocaleDateString("es-ES", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
        fechaCosechaDisplay.textContent = `Cosecha: ${fechaCosechaFormateada}`
      } else {
        fechaCosechaDisplay.textContent = "Cosecha: No especificada"
      }
    }
  
    /**
     * Valida el formulario antes de enviar
     * @returns {boolean} - Indica si el formulario es válido
     */
    function validarFormulario() {
      // Validar campos requeridos
      const camposRequeridos = ["id_ciclo", "nombre_ciclo", "fecha_plantacion", "fecha_cosecha", "estado", "descripcion"]
  
      for (const campo of camposRequeridos) {
        const elemento = document.getElementById(campo)
        if (!elemento.value.trim()) {
          mostrarNotificacion("Error", `El campo ${campo.replace(/_/g, " ")} es obligatorio`, "error")
          elemento.focus()
          return false
        }
      }
  
      // Validar que la fecha de cosecha sea posterior a la fecha de plantación
      const fechaPlantacion = new Date(document.getElementById("fecha_plantacion").value)
      const fechaCosecha = new Date(document.getElementById("fecha_cosecha").value)
  
      if (fechaCosecha <= fechaPlantacion) {
        mostrarNotificacion("Error", "La fecha de cosecha debe ser posterior a la fecha de plantación", "error")
        document.getElementById("fecha_cosecha").focus()
        return false
      }
  
      return true
    }
  
    /**
     * Guarda los cambios del ciclo en el servidor
     */
    async function guardarCambios() {
      try {
        // Recopilar datos del formulario como un objeto
        const datos = {
          id_ciclo: document.getElementById("id_ciclo").value,
          nombre_ciclo: document.getElementById("nombre_ciclo").value,
          fecha_plantacion: document.getElementById("fecha_plantacion").value,
          fecha_cosecha: document.getElementById("fecha_cosecha").value,
          estado: document.getElementById("estado").value,
          descripcion: document.getElementById("descripcion").value,
          novedades: document.getElementById("novedades").value,
          imagen: "nueva_imagen.jpg", // Esto se manejaría con una carga real de imagen
        }
  
        // Aquí se enviarían los datos al servidor
        const response = await fetch(`${API_BASE_URL}/ciclo-cultivo/${cicloId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(datos),
        })
  
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.message || "Error al actualizar los datos del ciclo")
        }
  
        const responseData = await response.json()
  
        mostrarNotificacion("Éxito", "Los datos del ciclo han sido actualizados correctamente", "success")
  
        if (responseData.ciclo) {
          cicloData = responseData.ciclo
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
  