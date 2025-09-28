document.addEventListener("DOMContentLoaded", () => {
    // Constantes para endpoints de API
    const API_BASE_URL = "http://localhost:5500"
  
    // Obtener el ID del usuario de la URL
    const urlParams = new URLSearchParams(window.location.search)
    const usuarioId = urlParams.get("id")
  
    // Verificar que existe un ID válido
    if (!usuarioId) {
      mostrarNotificacion("Error", "No se ha especificado un ID de usuario válido", "error")
      setTimeout(() => {
        window.location.href = "listar-usuarios.html"
      }, 3000)
      return
    }
  
    // Referencias a elementos del DOM
    const usuarioForm = document.getElementById("usuario-form")
    const profileImage = document.getElementById("profile-image")
    const profileImageContainer = document.getElementById("profile-image-container")
    const btnUploadImage = document.getElementById("btn-upload-image")
    const btnRemoveImage = document.getElementById("btn-remove-image")
    const imageUpload = document.getElementById("image-upload")
    const btnCancel = document.getElementById("btn-cancel")
    const btnSave = document.getElementById("btn-save")
    const passwordToggle = document.getElementById("password-toggle")
    const confirmPasswordToggle = document.getElementById("confirm-password-toggle")
  
    // Elementos de información de perfil
    const usuarioName = document.getElementById("usuario-name")
    const usuarioRol = document.getElementById("usuario-rol")
    const usuarioIdDisplay = document.getElementById("usuario-id")
    const usuarioDocumento = document.getElementById("usuario-documento")
    const usuarioEmail = document.getElementById("usuario-email")
    const usuarioTelefono = document.getElementById("usuario-telefono")
    const usuarioEstado = document.getElementById("usuario-estado")
  
    // Variables para almacenar datos
    let usuarioData = null
    let hasImageChanged = false
    let newImageFile = null
    let removeCurrentImage = false
  
    // Cargar datos del usuario
    cargarDatosUsuario()
  
    // Event Listeners
  
    // Manejo de imagen del usuario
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
      window.location.href = "listar-usuarios.html"
    })
  
    // Manejo de visibilidad de contraseñas
    passwordToggle.addEventListener("click", () => {
      const passwordInput = document.getElementById("contraseña")
      const type = passwordInput.getAttribute("type") === "password" ? "text" : "password"
      passwordInput.setAttribute("type", type)
      passwordToggle.innerHTML = type === "password" ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>'
    })
  
    confirmPasswordToggle.addEventListener("click", () => {
      const confirmPasswordInput = document.getElementById("confirmar_contraseña")
      const type = confirmPasswordInput.getAttribute("type") === "password" ? "text" : "password"
      confirmPasswordInput.setAttribute("type", type)
      confirmPasswordToggle.innerHTML =
        type === "password" ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>'
    })
  
    // Envío del formulario
    usuarioForm.addEventListener("submit", async (e) => {
      e.preventDefault()
  
      if (validarFormulario()) {
        // Deshabilitar el botón de guardar para evitar múltiples envíos
        btnSave.disabled = true
        btnSave.innerHTML =
          '<i class="fas fa-spinner fa-spin button__icon"></i><span class="button__text">Guardando...</span>'
  
        try {
          await guardarCambios()
          // Redirigir a la lista de usuarios después de guardar exitosamente
          setTimeout(() => {
            window.location.href = "listar-usuarios.html"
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
     * Carga los datos del usuario desde el servidor
     */
    async function cargarDatosUsuario() {
      try {
        const response = await fetch(`${API_BASE_URL}/usuario/${usuarioId}`)
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.mensaje || "Error al obtener datos del usuario")
        }
  
        usuarioData = await response.json()
  
        // Llenar el formulario con los datos
        llenarFormulario(usuarioData.usuario)
  
        // Actualizar la información del perfil
        actualizarInfoPerfil(usuarioData.usuario)
      } catch (error) {
        console.error("Error al cargar datos del usuario:", error)
  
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
        id_usuario: usuarioId || 1,
        rol: "Administrador",
        tipo_documento: "cedula de ciudadanía",
        numero_documento: "12345678",
        nombre: "Juan Pérez",
        email: "juan.perez@ejemplo.com",
        confirmacion_correo: "juan.perez@ejemplo.com",
        numero_telefonico: "+57 300 123 4567",
        estado: "habilitado",
        imagen: null,
      }
  
      usuarioData = datoEjemplo
  
      // Llenar el formulario con los datos de ejemplo
      llenarFormulario(usuarioData)
  
      // Actualizar la información del perfil
      actualizarInfoPerfil(usuarioData)
    }
  
    /**
     * Llena el formulario con los datos del usuario
     * @param {Object} data - Datos del usuario
     */
    function llenarFormulario(data) {
      document.getElementById("nombre").value = data.nombre || ""
      document.getElementById("rol").value = data.rol || ""
      document.getElementById("tipo_documento").value = data.tipo_documento || ""
      document.getElementById("numero_documento").value = data.numero_documento || ""
      document.getElementById("email").value = data.email || ""
      document.getElementById("confirmacion_correo").value = data.email || ""
      document.getElementById("numero_telefonico").value = data.numero_telefonico || ""
      document.getElementById("estado").value = data.estado || ""
  
      // No llenar los campos de contraseña, ya que son para cambiarla
  
      // Imagen del usuario
      if (data.imagen) {
        profileImage.src = data.imagen
      } else {
        profileImage.src = "placeholder.svg"
      }
    }
  
    /**
     * Actualiza la información visual del perfil del usuario
     * @param {Object} data - Datos del usuario
     */
    function actualizarInfoPerfil(data) {
      usuarioName.textContent = data.nombre || "Usuario"
      usuarioRol.textContent = data.rol || "Sin rol"
      usuarioIdDisplay.textContent = `ID: ${data.id_usuario || "N/A"}`
  
      // Mostrar información del documento
      const tipoDocumento = formatearTipoDocumento(data.tipo_documento)
      usuarioDocumento.innerHTML = `
        <i class="fas fa-id-card profile-info__icon"></i>
        <span>Documento: ${tipoDocumento} ${data.numero_documento || "N/A"}</span>
      `
  
      // Mostrar información del email
      usuarioEmail.innerHTML = `
        <i class="fas fa-envelope profile-info__icon"></i>
        <span>Email: ${data.email || "N/A"}</span>
      `
  
      // Mostrar información del teléfono
      usuarioTelefono.innerHTML = `
        <i class="fas fa-phone profile-info__icon"></i>
        <span>Teléfono: ${data.numero_telefonico || "N/A"}</span>
      `
  
      // Mostrar estado con icono de color
      const estadoIconClass =
        data.estado === "habilitado"
          ? "fas fa-circle profile-info__icon text-success"
          : "fas fa-circle profile-info__icon text-danger"
      const estadoTexto = data.estado === "habilitado" ? "Habilitado" : "Deshabilitado"
      usuarioEstado.innerHTML = `
        <i class="${estadoIconClass}"></i>
        <span>Estado: ${estadoTexto}</span>
      `
    }
  
    /**
     * Formatea el tipo de documento para mostrar
     * @param {string} tipo - Tipo de documento
     * @returns {string} - Tipo de documento formateado
     */
    function formatearTipoDocumento(tipo) {
      if (!tipo) return "N/A"
  
      const formateos = {
        "cedula de ciudadanía": "CC",
        "tarjeta de identidad": "TI",
        "cedula de extranjería": "CE",
        PEP: "PEP",
        "permiso por protección temporal": "PPT",
      }
  
      return formateos[tipo] || tipo
    }
  
    /**
     * Valida el formulario antes de enviar
     * @returns {boolean} - Indica si el formulario es válido
     */
    function validarFormulario() {
      // Validar campos requeridos
      const camposRequeridos = [
        "nombre",
        "rol",
        "tipo_documento",
        "numero_documento",
        "email",
        "confirmacion_correo",
        "estado",
      ]
  
      for (const campo of camposRequeridos) {
        const elemento = document.getElementById(campo)
        if (!elemento.value.trim()) {
          mostrarNotificacion("Error", `El campo ${campo.replace(/_/g, " ")} es obligatorio`, "error")
          elemento.focus()
          return false
        }
      }
  
      // Validar que los correos coincidan
      const email = document.getElementById("email").value
      const confirmacionCorreo = document.getElementById("confirmacion_correo").value
  
      if (email !== confirmacionCorreo) {
        mostrarNotificacion("Error", "Los correos electrónicos no coinciden", "error")
        document.getElementById("confirmacion_correo").focus()
        return false
      }
  
      // Validar formato de correo electrónico
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        mostrarNotificacion("Error", "El formato del correo electrónico no es válido", "error")
        document.getElementById("email").focus()
        return false
      }
  
      // Validar contraseñas si se están cambiando
      const contraseña = document.getElementById("contraseña").value
      const confirmarContraseña = document.getElementById("confirmar_contraseña").value
  
      if (contraseña) {
        // Si se está cambiando la contraseña, validar que coincidan
        if (contraseña !== confirmarContraseña) {
          mostrarNotificacion("Error", "Las contraseñas no coinciden", "error")
          document.getElementById("confirmar_contraseña").focus()
          return false
        }
  
        // Validar longitud mínima de la contraseña
        if (contraseña.length < 8) {
          mostrarNotificacion("Error", "La contraseña debe tener al menos 8 caracteres", "error")
          document.getElementById("contraseña").focus()
          return false
        }
      }
  
      return true
    }
  
    /**
     * Guarda los cambios del usuario en el servidor
     */
    async function guardarCambios() {
      try {
        // Recopilar datos del formulario como un objeto
        const datos = {
          id_usuario: usuarioId,
          nombre: document.getElementById("nombre").value,
          rol: document.getElementById("rol").value,
          tipo_documento: document.getElementById("tipo_documento").value,
          numero_documento: document.getElementById("numero_documento").value,
          email: document.getElementById("email").value,
          confirmacion_correo: document.getElementById("confirmacion_correo").value,
          numero_telefonico: document.getElementById("numero_telefonico").value,
          estado: document.getElementById("estado").value,
        }
  
        // Añadir contraseña solo si se está cambiando
        const contraseña = document.getElementById("contraseña").value
        if (contraseña) {
          datos.contraseña = contraseña
        }
  
        // Aquí se enviarían los datos al servidor
        const response = await fetch(`${API_BASE_URL}/usuario/${usuarioId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(datos),
        })
  
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.message || "Error al actualizar los datos del usuario")
        }
  
        const responseData = await response.json()
  
        mostrarNotificacion("Éxito", "Los datos del usuario han sido actualizados correctamente", "success")
  
        if (responseData.usuario) {
          usuarioData = responseData.usuario
        }
      } catch (error) {
        console.error("Error al guardar cambios:", error)
        mostrarNotificacion("Error", error.message || "No se pudieron guardar los cambios", "error")
        throw error
      }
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
  