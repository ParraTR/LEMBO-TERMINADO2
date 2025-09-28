document.addEventListener("DOMContentLoaded", () => {
    // Constantes para endpoints de API
    const API_BASE_URL = "http://localhost:5500"
  
    // Obtener el ID del cultivo de la URL
    const urlParams = new URLSearchParams(window.location.search)
    const cultivoId = urlParams.get("id")
  
    // Verificar que existe un ID válido
    if (!cultivoId) {
      mostrarNotificacion("Error", "No se ha especificado un ID de cultivo válido", "error")
      setTimeout(() => {
        window.location.href = "listar-cultivos.html"
      }, 3000)
      return
    }
  
    // Referencias a elementos del DOM
    const cultivoForm = document.getElementById("cultivo-form")
    const profileImage = document.getElementById("profile-image")
    const profileImageContainer = document.getElementById("profile-image-container")
    const btnUploadImage = document.getElementById("btn-upload-image")
    const btnRemoveImage = document.getElementById("btn-remove-image")
    const imageUpload = document.getElementById("image-upload")
    const btnCancel = document.getElementById("btn-cancel")
    const btnSave = document.getElementById("btn-save")
  
    // Elementos de información de perfil
    const cultivoName = document.getElementById("cultivo-name")
    const cultivoType = document.getElementById("cultivo-type")
    const cultivoIdDisplay = document.getElementById("cultivo-id")
    const fechaPlantacionDisplay = document.getElementById("fecha-plantacion")
    const fechaCosechaDisplay = document.getElementById("fecha-cosecha")
  
    // Variables para almacenar datos
    let cultivoData = null
    let hasImageChanged = false
    let newImageFile = null
    let removeCurrentImage = false
  
    // Cargar datos del cultivo
    cargarDatosCultivo()
  
    // Event Listeners
  
    // Manejo de imagen del cultivo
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
      window.location.href = "listar-cultivos.html"
    })
  
    // Envío del formulario
    cultivoForm.addEventListener("submit", async (e) => {
      e.preventDefault()
  
      if (validarFormulario()) {
        // Deshabilitar el botón de guardar para evitar múltiples envíos
        btnSave.disabled = true
        btnSave.innerHTML =
          '<i class="fas fa-spinner fa-spin button__icon"></i><span class="button__text">Guardando...</span>'
  
        try {
          await guardarCambios()
          // Redirigir a la lista de cultivos después de guardar exitosamente
          setTimeout(() => {
            window.location.href = "listar-cultivos.html"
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
     * Carga los datos del cultivo desde el servidor
     */
    async function cargarDatosCultivo() {
      try {
        const response = await fetch(`${API_BASE_URL}/cultivos/${cultivoId}`)
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.mensaje || "Error al obtener datos del cultivo")
        }
  
        cultivoData = await response.json()
  
        // Llenar el formulario con los datos
        llenarFormulario(cultivoData.cultivo)
  
        // Actualizar la información del perfil
        actualizarInfoPerfil(cultivoData.cultivo)
      } catch (error) {
        console.error("Error al cargar datos del cultivo:", error)
  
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
        id_cultivo: cultivoId,
        nombre: "Tomate Cherry",
        descripcion: "Variedad de tomate cherry de alto rendimiento adaptada al clima local",
        tipo: "verduras",
        fecha_plantacion: "2023-04-10",
        fecha_cosecha: "2023-06-15",
        clima_ideal: "Templado, con temperaturas entre 18°C y 25°C",
        tipo_suelo: "Franco-arenoso, bien drenado, pH entre 6.0 y 6.8",
        imagen: null,
        fecha_creacion: "2023-04-05T09:15:00",
      }
  
      cultivoData = datoEjemplo
  
      // Llenar el formulario con los datos de ejemplo
      llenarFormulario(cultivoData)
  
      // Actualizar la información del perfil
      actualizarInfoPerfil(cultivoData)
    }
  
    /**
     * Llena el formulario con los datos del cultivo
     * @param {Object} data - Datos del cultivo
     */
    function llenarFormulario(data) {
      document.getElementById("nombre").value = data.nombre || ""
      document.getElementById("tipo").value = data.tipo || ""
      document.getElementById("fecha_plantacion").value = formatearFechaInput(data.fecha_plantacion) || ""
      document.getElementById("fecha_cosecha").value = formatearFechaInput(data.fecha_cosecha) || ""
      document.getElementById("descripcion").value = data.descripcion || ""
      document.getElementById("clima_ideal").value = data.clima_ideal || ""
      document.getElementById("tipo_suelo").value = data.tipo_suelo || ""
  
      // Imagen del cultivo
      if (data.imagen) {
        profileImage.src = data.imagen
      } else {
        profileImage.src = "placeholder.svg"
      }
    }
  
    /**
     * Actualiza la información visual del perfil del cultivo
     * @param {Object} data - Datos del cultivo
     */
    function actualizarInfoPerfil(data) {
      cultivoName.textContent = data.nombre || "Cultivo"
  
      // Mostrar tipo de cultivo con primera letra en mayúscula
      const tipoFormateado = data.tipo ? data.tipo.charAt(0).toUpperCase() + data.tipo.slice(1) : "No especificado"
      cultivoType.textContent = tipoFormateado
  
      cultivoIdDisplay.textContent = `ID: ${data.id_cultivo || "N/A"}`
  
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
      const camposRequeridos = ["nombre", "tipo", "fecha_plantacion", "fecha_cosecha", "descripcion"]
  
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
     * Guarda los cambios del cultivo en el servidor
     */
    async function guardarCambios() {
      try {
        // Recopilar datos del formulario como un objeto
        const datos = {
          id_cultivo: cultivoId,
          nombre: document.getElementById("nombre").value,
          tipo: document.getElementById("tipo").value,
          fecha_plantacion: document.getElementById("fecha_plantacion").value,
          fecha_cosecha: document.getElementById("fecha_cosecha").value,
          descripcion: document.getElementById("descripcion").value,
          clima_ideal: document.getElementById("clima_ideal").value,
          tipo_suelo: document.getElementById("tipo_suelo").value,
          imagen: "nueva_imagen.jpg", 
        }
  
        // Aquí se enviarían los datos al servidor
        const response = await fetch(`${API_BASE_URL}/cultivos/${cultivoId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(datos),
        })
  
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.message || "Error al actualizar los datos del cultivo")
        }
  
        const responseData = await response.json()
  
        mostrarNotificacion("Éxito", "Los datos del cultivo han sido actualizados correctamente", "success")
  
        if (responseData.cultivo) {
          cultivoData = responseData.cultivo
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
  