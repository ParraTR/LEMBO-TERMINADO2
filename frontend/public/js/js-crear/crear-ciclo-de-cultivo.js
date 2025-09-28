document.addEventListener("DOMContentLoaded", () => {
  // Constantes para endpoints de API
  const API_BASE_URL = "http://localhost:5500";

  // Referencias a elementos del DOM
  const form = document.querySelector(".crear-ciclo__form");
  const actionButtons = document.getElementById("action__buttons");
  const mensajeEstado = document.getElementById("mensaje-estado");

  // Crear botones de acción
  crearBotonesAccion();

  // Event Listeners
  form.addEventListener("submit", handleSubmit);

  /**
   * Crea los botones de acción en el formulario
   */
  function crearBotonesAccion() {
    actionButtons.innerHTML = `
      <button type="button" id="btn-cancelar" class="formulario__boton formulario__boton--secundario">
        <i class="fas fa-times"></i> Cancelar
      </button>
      <button type="submit" id="btn-guardar" class="formulario__boton formulario__boton--primario">
        <i class="fas fa-save"></i> Guardar
      </button>
    `;

    // Agregar event listener al botón cancelar
    document.getElementById("btn-cancelar").addEventListener("click", () => {
      window.location.href = "/frontend/public/views/html-ciclo-cultivos/listar-ciclo-cultivos.html";
    });
  }

  /**
   * Maneja el envío del formulario
   * @param {Event} event - Evento de submit
   */
  async function handleSubmit(event) {
    event.preventDefault();

    // Validar el formulario
    if (!validarFormulario()) {
      return;
    }

    try {
      const formData = {
        nombre_ciclo: document.getElementById("nombre__ciclo").value,
        descripcion: document.getElementById("descripcion").value,
        novedades: document.getElementById("novedades").value,
        fecha_plantacion: document.getElementById("fecha__plantacion").value,
        fecha_cosecha: document.getElementById("fecha__cosecha").value,
        estado: document.getElementById("estado").value
      };

      // Enviar datos al servidor
      const response = await fetch(`${API_BASE_URL}/ciclo-cultivo`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });

      // Procesar respuesta
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.mensaje || "Error al guardar el ciclo de cultivo");
      }

      const responseData = await response.json();
      
      // Mostrar mensaje de éxito
      mostrarMensaje("¡Ciclo de cultivo creado exitosamente!", "success");
      
      // Redireccionar después de 2 segundos
      setTimeout(() => {
        window.location.href = "/frontend/public/views/html-ciclo-cultivos/listar-ciclo-cultivos.html";
      }, 2000);
      
    } catch (error) {
      console.error("Error al guardar el ciclo de cultivo:", error);
      mostrarMensaje(error.message || "No se pudo guardar el ciclo de cultivo", "error");
      
      // Reactivar el botón de guardar
      btnGuardar.disabled = false;
      btnGuardar.innerHTML = '<i class="fas fa-save"></i> Guardar';
    }
  }

  /**
   * Valida el formulario antes de enviar
   * @returns {boolean} - Indica si el formulario es válido
   */
  function validarFormulario() {
    // Limpiar mensajes previos
    mensajeEstado.textContent = "";
    mensajeEstado.className = "mensaje-estado";
    
    // Validar campos requeridos
    const camposRequeridos = [
      { id: "nombre__ciclo", nombre: "Nombre Ciclo del Cultivo" },
      { id: "descripcion", nombre: "Descripción del Ciclo" },
      { id: "fecha__plantacion", nombre: "Fecha de Plantación" },
      { id: "fecha__cosecha", nombre: "Fecha de Cosecha" },
      { id: "estado", nombre: "Estado" }
    ];

    for (const campo of camposRequeridos) {
      const elemento = document.getElementById(campo.id);
      if (!elemento.value.trim()) {
        mostrarMensaje(`El campo ${campo.nombre} es obligatorio`, "error");
        elemento.focus();
        return false;
      }
    }

    // Validar que la fecha de cosecha sea posterior a la fecha de plantación
    const fechaPlantacion = new Date(document.getElementById("fecha__plantacion").value);
    const fechaCosecha = new Date(document.getElementById("fecha__cosecha").value);

    if (fechaCosecha <= fechaPlantacion) {
      mostrarMensaje("La fecha de cosecha debe ser posterior a la fecha de plantación", "error");
      document.getElementById("fecha__cosecha").focus();
      return false;
    }

    return true;
  }

  /**
   * Muestra un mensaje en el contenedor de mensajes
   * @param {string} mensaje - Mensaje a mostrar
   * @param {string} tipo - Tipo de mensaje (success, error, warning, info)
   */
  function mostrarMensaje(mensaje, tipo = "info") {
    mensajeEstado.textContent = mensaje;
    mensajeEstado.className = `mensaje-estado mensaje-estado--${tipo}`;
    
    // Hacer scroll al mensaje
    mensajeEstado.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /**
   * Genera un ID único para el ciclo de cultivo (opcional)
   * @returns {string} - ID generado
   */
  function generarIdCiclo() {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
    return `CICLO-${año}${mes}-${random}`;
  }

});