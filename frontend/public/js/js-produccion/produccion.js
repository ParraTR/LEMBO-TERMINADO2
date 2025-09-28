//import { Chart } from "@/components/ui/chart"
document.addEventListener("DOMContentLoaded", () => {


  // Variables globales
  const API_URL = "http://localhost:5500"
  let sensoresSeleccionados = []
  let insumosSeleccionados = []
  let sensorChart = null

  // Elementos del DOM
  const responsableSelect = document.getElementById("responsable")
  const nombreProduccionInput = document.getElementById("nombreProduccion")
  const cultivoSelect = document.getElementById("cultivo")
  const cicloCultivoSelect = document.getElementById("cicloCultivo")
  const sensorSelect = document.getElementById("sensorSelect")
  const sensoresSeleccionadosDiv = document.getElementById("sensoresSeleccionados")
  const sensoresErrorDiv = document.getElementById("sensoresError")
  const sensorChartPlaceholder = document.getElementById("sensorChartPlaceholder")
  const sensorCanvas = document.getElementById("sensorCanvas")
  const insumoSelect = document.getElementById("insumoSelect")
  const insumosSeleccionadosDiv = document.getElementById("insumosSeleccionados")
  const insumosErrorDiv = document.getElementById("insumosError")
  const inversionInput = document.getElementById("inversion")
  const metaInput = document.getElementById("meta")
  const fechaInicioInput = document.getElementById("fechaInicio")
  const fechaFinInput = document.getElementById("fechaFin")
  const fechaFinErrorDiv = document.getElementById("fechaFinError")
  const nombreProduccionErrorDiv = document.getElementById("nombreProduccionError")
  const crearBtn = document.getElementById("crearBtn")
  const guardarBorradorBtn = document.getElementById("guardarBorradorBtn")
  const produccionForm = document.getElementById("produccionForm")
  const currentUserSpan = document.getElementById("currentUser")

  // Modales
  const responsableModal = document.getElementById("responsableModal")
  const cultivoModal = document.getElementById("cultivoModal")
  const cicloModal = document.getElementById("cicloModal")
  const sensorModal = document.getElementById("sensorModal")
  const insumoModal = document.getElementById("insumoModal")

  // Botones para abrir modales
  const addResponsableBtn = document.getElementById("addResponsableBtn")
  const addCultivoBtn = document.getElementById("addCultivoBtn")
  const addCicloBtn = document.getElementById("addCicloBtn")
  const addSensorBtn = document.getElementById("addSensorBtn")
  const addInsumoBtn = document.getElementById("addInsumoBtn")

  // Botones para cerrar modales
  const closeResponsableModal = document.getElementById("closeResponsableModal")
  const closeCultivoModal = document.getElementById("closeCultivoModal")
  const closeCicloModal = document.getElementById("closeCicloModal")
  const closeSensorModal = document.getElementById("closeSensorModal")
  const closeInsumoModal = document.getElementById("closeInsumoModal")

  // Formularios de modales
  const responsableForm = document.getElementById("responsableForm")
  const cultivoForm = document.getElementById("cultivoForm")
  const cicloForm = document.getElementById("cicloForm")
  const sensorForm = document.getElementById("sensorForm")
  const insumoForm = document.getElementById("insumoForm")

  // Sistema de notificaciones
  let notificacionTimeout = null
  
  // Crear el contenedor de notificaciones si no existe
  function crearContenedorNotificaciones() {
    if (!document.getElementById("notificacion-container")) {
      const notificacionContainer = document.createElement("div")
      notificacionContainer.id = "notificacion-container"
      notificacionContainer.innerHTML = `
        <style>
          #notificacion-container {
            position: fixed;
            bottom: 20px;
            left: 20px;
            z-index: 9999;
          }
          
          .notificacion {
            display: flex;
            align-items: flex-start;
            padding: 12px 16px;
            border-radius: 4px;
            margin-bottom: 10px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
            max-width: 350px;
            animation: slideIn 0.3s ease-out forwards;
            opacity: 0;
            transform: translateY(20px);
          }
          
          @keyframes slideIn {
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes slideOut {
            to {
              opacity: 0;
              transform: translateY(20px);
            }
          }
          
          .notificacion.saliendo {
            animation: slideOut 0.3s ease-in forwards;
          }
          
          .notificacion-icono {
            margin-right: 12px;
            font-size: 18px;
          }
          
          .notificacion-contenido {
            flex: 1;
          }
          
          .notificacion-titulo {
            font-weight: bold;
            margin-bottom: 4px;
          }
          
          .notificacion-mensaje {
            margin: 0;
          }
          
          .notificacion-cerrar {
            background: none;
            border: none;
            color: rgba(0, 0, 0, 0.45);
            cursor: pointer;
            font-size: 16px;
            margin-left: 8px;
            padding: 0;
          }
          
          .notificacion-cerrar:hover {
            color: rgba(0, 0, 0, 0.75);
          }
          
          .notificacion-exito {
            background-color: #f6ffed;
            border: 1px solid #b7eb8f;
          }
          
          .notificacion-exito .notificacion-icono {
            color: #52c41a;
          }
          
          .notificacion-error {
            background-color: #fff2f0;
            border: 1px solid #ffccc7;
          }
          
          .notificacion-error .notificacion-icono {
            color: #ff4d4f;
          }
          
          .notificacion-advertencia {
            background-color: #fffbe6;
            border: 1px solid #ffe58f;
          }
          
          .notificacion-advertencia .notificacion-icono {
            color: #faad14;
          }
          
          .notificacion-info {
            background-color: #e6f7ff;
            border: 1px solid #91d5ff;
          }
          
          .notificacion-info .notificacion-icono {
            color: #1890ff;
          }
        </style>
      `
      document.body.appendChild(notificacionContainer)
    }
  }

  // Mostrar notificación
  function mostrarNotificacion(mensaje, tipo = "info", duracion = 5000) {
    crearContenedorNotificaciones()
    
    const container = document.getElementById("notificacion-container")
    
    // Configurar icono y clase según el tipo
    let icono = "ℹ️"
    let titulo = "Información"
    let clase = "notificacion-info"
    
    switch (tipo) {
      case "exito":
        icono = "✅"
        titulo = "Éxito"
        clase = "notificacion-exito"
        break
      case "error":
        icono = "❌"
        titulo = "Error"
        clase = "notificacion-error"
        break
      case "advertencia":
        icono = "⚠️"
        titulo = "Advertencia"
        clase = "notificacion-advertencia"
        break
    }
    
    // Crear elemento de notificación
    const notificacion = document.createElement("div")
    notificacion.className = `notificacion ${clase}`
    notificacion.innerHTML = `
      <div class="notificacion-icono">${icono}</div>
      <div class="notificacion-contenido">
        <div class="notificacion-titulo">${titulo}</div>
        <p class="notificacion-mensaje">${mensaje}</p>
      </div>
      <button class="notificacion-cerrar">&times;</button>
    `
    
    // Agregar al contenedor
    container.appendChild(notificacion)
    
    // Configurar evento para cerrar
    const cerrarBtn = notificacion.querySelector(".notificacion-cerrar")
    cerrarBtn.addEventListener("click", () => {
      cerrarNotificacion(notificacion)
    })
    
    // Auto cerrar después de la duración especificada
    setTimeout(() => {
      cerrarNotificacion(notificacion)
    }, duracion)
  }
  
  // Cerrar notificación con animación
  function cerrarNotificacion(notificacion) {
    notificacion.classList.add("saliendo")
    setTimeout(() => {
      if (notificacion.parentNode) {
        notificacion.parentNode.removeChild(notificacion)
      }
    }, 300) // Duración de la animación
  }

  // Inicialización
  init()

  // Función de inicialización
  async function init() {

    // Establecer fecha actual como fecha de inicio por defecto
    const fechaActual = new Date().toISOString().split("T")[0]
    fechaInicioInput.value = fechaActual

    // Cargar datos iniciales
    try {
      await Promise.all([
        cargarResponsables(),
        cargarCultivos(),
        cargarCiclosCultivo(),
        cargarSensores(),
        cargarInsumos(),
      ])
    } catch (error) {
      console.error("Error al cargar datos iniciales:", error)
      mostrarNotificacion("Error al cargar datos iniciales. Por favor, recargue la página.", "error")
    }


    // Configurar validaciones
    setupValidaciones()

    // Configurar eventos
    setupEventListeners()
  }



  // Cargar responsables desde la API
  async function cargarResponsables() {
    try {
      const response = await fetch(`${API_URL}/usuario`)

      if (!response.ok) {
        throw new Error(`Error al cargar responsables: ${response.status}`)
      }

      const usuarios = await response.json()

      responsableSelect.innerHTML = '<option value="">Seleccionar responsable</option>'
      usuarios.results.forEach((usuario) => {
        const option = document.createElement("option")
        option.value = usuario.id_usuario
        option.textContent = `${usuario.nombre} (${usuario.rol})`
        responsableSelect.appendChild(option)
      })

    } catch (error) {
      console.error("Error al cargar responsables:", error)
      mostrarNotificacion("No se pudieron cargar los responsables", "error")
    }
  }

  // Cargar cultivos desde la API
  async function cargarCultivos() {
    try {
      const response = await fetch(`${API_URL}/cultivos`)

      if (!response.ok) {
        throw new Error(`Error al cargar cultivos: ${response.status}`)
      }

      const cultivos = await response.json()

      cultivoSelect.innerHTML = '<option value="">Seleccionar cultivo</option>'

      cultivos.results.forEach((cultivo) => {
        const option = document.createElement("option")
        option.value = cultivo.id_cultivo
        option.textContent = `${cultivo.nombre} (${cultivo.tipo})`
        cultivoSelect.appendChild(option)
      })
    } catch (error) {
      console.error("Error al cargar cultivos:", error)
      mostrarNotificacion("No se pudieron cargar los cultivos", "error")
    }
  }

  // Cargar ciclos de cultivo desde la API
  async function cargarCiclosCultivo() {
    try {
      const response = await fetch(`${API_URL}/ciclo-cultivo`)

      if (!response.ok) {
        throw new Error(`Error al cargar ciclos de cultivo: ${response.status}`)
      }

      const ciclos = await response.json()

      cicloCultivoSelect.innerHTML = '<option value="">Seleccionar ciclo de cultivo</option>'

      ciclos.results.forEach((ciclo) => {
        const option = document.createElement("option")
        option.value = ciclo.id_ciclo
        option.textContent = `${ciclo.nombre_ciclo} (${ciclo.estado})`
        cicloCultivoSelect.appendChild(option)
      })
    } catch (error) {
      console.error("Error al cargar ciclos de cultivo:", error)
      mostrarNotificacion("No se pudieron cargar los ciclos de cultivo", "error")
    }
  }

  // Cargar sensores desde la API
  async function cargarSensores() {
    try {
      const response = await fetch(`${API_URL}/sensores`)

      if (!response.ok) {
        throw new Error(`Error al cargar sensores: ${response.status}`)
      }

      const sensores = await response.json()

      sensorSelect.innerHTML = '<option value="">Seleccionar sensor</option>'

      sensores.results.forEach((sensor) => {
        const option = document.createElement("option")
        option.value = sensor.id_sensor
        option.textContent = `${sensor.nombre} (${sensor.tipo}) - ${sensor.estado_conexion}`
        option.dataset.tipo = sensor.tipo
        sensorSelect.appendChild(option)
      })
    } catch (error) {
      console.error("Error al cargar sensores:", error)
      mostrarNotificacion("No se pudieron cargar los sensores", "error")
    }
  }

  // Cargar insumos desde la API
  async function cargarInsumos() {
    try {
      const response = await fetch(`${API_URL}/insumo`)

      if (!response.ok) {
        throw new Error(`Error al cargar insumos: ${response.status}`)
      }

      const insumos = await response.json()

      insumoSelect.innerHTML = '<option value="">Seleccionar insumo</option>'

      insumos.results.forEach((insumo) => {
        const option = document.createElement("option")
        option.value = insumo.id_insumo
        option.textContent = `${insumo.nombre} (${insumo.tipo}) - $${insumo.precio}`
        option.dataset.precio = insumo.precio
        insumoSelect.appendChild(option)
      })
    } catch (error) {
      console.error("Error al cargar insumos:", error)
      mostrarNotificacion("No se pudieron cargar los insumos", "error")
    }
  }

  // Configurar validaciones
  function setupValidaciones() {
    // Validación de nombre de producción
    nombreProduccionInput.addEventListener("input", validarNombreProduccion)

    // Validación de fecha de fin
    fechaFinInput.addEventListener("change", validarFechaFin)
    fechaInicioInput.addEventListener("change", () => {
      if (fechaFinInput.value) {
        validarFechaFin()
      }
    })

    // Validar formulario completo para habilitar/deshabilitar botón Crear
    function validarFormulario() {
      const camposRequeridos = [
        responsableSelect.value,
        nombreProduccionInput.value && !nombreProduccionErrorDiv.textContent,
        cultivoSelect.value,
        cicloCultivoSelect.value,
        sensoresSeleccionados.length > 0 && !sensoresErrorDiv.textContent,
        insumosSeleccionados.length > 0 && !insumosErrorDiv.textContent,
        fechaInicioInput.value,
        fechaFinInput.value && !fechaFinErrorDiv.textContent,
      ]

      const formularioValido = camposRequeridos.every((campo) => campo)
      crearBtn.disabled = !formularioValido
    }

    // Agregar evento de validación a todos los campos requeridos
    const camposValidacion = [
      responsableSelect,
      nombreProduccionInput,
      cultivoSelect,
      cicloCultivoSelect,
      fechaInicioInput,
      fechaFinInput,
    ]

    camposValidacion.forEach((campo) => {
      campo.addEventListener("change", validarFormulario)
      campo.addEventListener("input", validarFormulario)
    })

    // Validar cuando cambian los sensores o insumos seleccionados
    const observerCallback = () => validarFormulario()
    const observer = new MutationObserver(observerCallback)

    observer.observe(sensoresSeleccionadosDiv, { childList: true })
    observer.observe(insumosSeleccionadosDiv, { childList: true })
    observer.observe(sensoresErrorDiv, { childList: true, characterData: true, subtree: true })
    observer.observe(insumosErrorDiv, { childList: true, characterData: true, subtree: true })
  }

  // Validar nombre de producción
  function validarNombreProduccion() {
    const nombre = nombreProduccionInput.value.trim()
    let error = ""

    if (nombre.length === 0) {
      error = "El nombre de producción es obligatorio"
    } else if (nombre.length < 3) {
      error = "El nombre debe tener al menos 3 caracteres"
    } else if (nombre.length > 100) {
      error = "El nombre no puede exceder los 100 caracteres"
    } else if (!/[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(nombre)) {
      error = "El nombre debe contener al menos una letra"
    }

    nombreProduccionErrorDiv.textContent = error
    return error === ""
  }

  // Validar fecha de fin
  function validarFechaFin() {
    const fechaInicio = new Date(fechaInicioInput.value)
    const fechaFin = new Date(fechaFinInput.value)
    let error = ""

    if (fechaFin < fechaInicio) {
      error = "La fecha de fin no puede ser anterior a la fecha de inicio"
    }

    fechaFinErrorDiv.textContent = error
    return error === ""
  }

  // Configurar eventos
  function setupEventListeners() {
    // Eventos para agregar sensores
    sensorSelect.addEventListener("change", function () {
      if (this.value) {
        agregarSensor(
          this.value,
          this.options[this.selectedIndex].textContent,
          this.options[this.selectedIndex].dataset.tipo,
        )
        this.value = ""
      }
    })

    // Eventos para agregar insumos
    insumoSelect.addEventListener("change", function () {
      if (this.value) {
        agregarInsumo(
          this.value,
          this.options[this.selectedIndex].textContent,
          Number.parseFloat(this.options[this.selectedIndex].dataset.precio),
        )
        this.value = ""
      }
    })

    // Eventos para abrir modales
    addResponsableBtn.addEventListener("click", () => abrirModal(responsableModal))
    addCultivoBtn.addEventListener("click", () => abrirModal(cultivoModal))
    addCicloBtn.addEventListener("click", () => abrirModal(cicloModal))
    addSensorBtn.addEventListener("click", () => abrirModal(sensorModal))
    addInsumoBtn.addEventListener("click", () => abrirModal(insumoModal))

    // Eventos para cerrar modales
    closeResponsableModal.addEventListener("click", () => cerrarModal(responsableModal))
    closeCultivoModal.addEventListener("click", () => cerrarModal(cultivoModal))
    closeCicloModal.addEventListener("click", () => cerrarModal(cicloModal))
    closeSensorModal.addEventListener("click", () => cerrarModal(sensorModal))
    closeInsumoModal.addEventListener("click", () => cerrarModal(insumoModal))

    // Eventos para enviar formularios de modales
    responsableForm.addEventListener("submit", enviarFormularioResponsable)
    cultivoForm.addEventListener("submit", enviarFormularioCultivo)
    cicloForm.addEventListener("submit", enviarFormularioCiclo)
    sensorForm.addEventListener("submit", enviarFormularioSensor)
    insumoForm.addEventListener("submit", enviarFormularioInsumo)

    // Evento para enviar formulario principal
    produccionForm.addEventListener("submit", enviarFormularioProduccion)

    // Evento para guardar borrador
    guardarBorradorBtn.addEventListener("click", guardarBorrador)
  }

  // Agregar sensor a la lista de seleccionados
  function agregarSensor(id, nombre, tipo) {
    // Verificar si ya está seleccionado
    if (sensoresSeleccionados.some((sensor) => sensor.id === id)) {
      sensoresErrorDiv.textContent = "Este sensor ya está seleccionado"
      return
    }

    // Verificar límite de 3 sensores
    if (sensoresSeleccionados.length >= 3) {
      sensoresErrorDiv.textContent = "No se pueden seleccionar más de 3 sensores"
      return
    }

    sensoresErrorDiv.textContent = ""

    // Agregar a la lista
    sensoresSeleccionados.push({ id, nombre, tipo })

    // Crear elemento visual
    const sensorTag = document.createElement("div")
    sensorTag.className = "form__tag"
    sensorTag.innerHTML = `
            ${nombre}
            <button type="button" class="form__tag-remove" data-id="${id}">&times;</button>
        `

    // Agregar evento para eliminar
    sensorTag.querySelector(".form__tag-remove").addEventListener("click", function () {
      const sensorId = this.dataset.id
      sensoresSeleccionados = sensoresSeleccionados.filter((sensor) => sensor.id !== sensorId)
      sensorTag.remove()
      actualizarGraficoSensores()
    })

    sensoresSeleccionadosDiv.appendChild(sensorTag)

    // Actualizar gráfico
    actualizarGraficoSensores()
  }

  // Actualizar gráfico de sensores
  function actualizarGraficoSensores() {
    if (sensoresSeleccionados.length === 0) {
      sensorChartPlaceholder.style.display = "flex"
      if (sensorChart) {
        sensorChart.destroy()
        sensorChart = null
      }
      return
    }

    sensorChartPlaceholder.style.display = "none"

    // Generar datos aleatorios para el gráfico
    const labels = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
    const datasets = sensoresSeleccionados.map((sensor) => {
      // Colores según tipo de sensor
      let color
      switch (sensor.tipo) {
        case "temperatura":
          color = "rgb(255, 99, 132)"
          break
        case "humedad":
          color = "rgb(54, 162, 235)"
          break
        case "presion":
          color = "rgb(255, 205, 86)"
          break
        case "luz":
          color = "rgb(75, 192, 192)"
          break
        default:
          color = "rgb(153, 102, 255)"
      }

      // Generar datos aleatorios
      const data = Array.from({ length: 12 }, () => Math.floor(Math.random() * 100))

      return {
        label: sensor.nombre,
        data: data,
        borderColor: color,
        backgroundColor: color + "20",
        tension: 0.3,
      }
    })

    // Crear o actualizar gráfico
    if (sensorChart) {
      sensorChart.data.datasets = datasets
      sensorChart.update()
    } else {
      // Usar Chart.js que ya está incluido en el HTML
      sensorChart = new Chart(sensorCanvas, {
        type: "line",
        data: {
          labels: labels,
          datasets: datasets,
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "top",
            },
            title: {
              display: true,
              text: "Lecturas de Sensores",
            },
          },
        },
      })
    }
  }

  // Agregar insumo a la lista de seleccionados
  function agregarInsumo(id, nombre, precio) {
    // Verificar si ya está seleccionado
    if (insumosSeleccionados.some((insumo) => insumo.id === id)) {
      insumosErrorDiv.textContent = "Este insumo ya está seleccionado"
      return
    }

    insumosErrorDiv.textContent = ""

    // Agregar a la lista
    insumosSeleccionados.push({ id, nombre, precio })

    // Crear elemento visual
    const insumoTag = document.createElement("div")
    insumoTag.className = "form__tag"
    insumoTag.innerHTML = `
            ${nombre}
            <button type="button" class="form__tag-remove" data-id="${id}">&times;</button>
        `

    // Agregar evento para eliminar
    insumoTag.querySelector(".form__tag-remove").addEventListener("click", function () {
      const insumoId = this.dataset.id
      insumosSeleccionados = insumosSeleccionados.filter((insumo) => insumo.id !== insumoId)
      insumoTag.remove()
      actualizarInversion()
    })

    insumosSeleccionadosDiv.appendChild(insumoTag)

    // Actualizar inversión
    actualizarInversion()
  }

  // Actualizar inversión y meta
  function actualizarInversion() {
    // Calcular inversión total
    const inversion = insumosSeleccionados.reduce((total, insumo) => total + insumo.precio, 0)
    inversionInput.value = `$${inversion.toFixed(2)}`

    // Calcular meta (estimación de ganancias) - simulamos un 30% de ganancia
    const meta = inversion * 1.3
    metaInput.value = `$${meta.toFixed(2)}`
  }

  // Abrir modal
  function abrirModal(modal) {
    modal.classList.add("modal--active")
  }

  // Cerrar modal
  function cerrarModal(modal) {
    modal.classList.remove("modal--active")
    location.reload();
  }

  // Enviar formulario de responsable
  async function enviarFormularioResponsable(e) {
    e.preventDefault()

    const nuevoResponsable = {
      tipo_documento: document.getElementById("tipoDocumento").value,
      numero_documento: document.getElementById("numeroDocumento").value,
      nombre: document.getElementById("nombreResponsable").value,
      email: document.getElementById("emailResponsable").value,
      numero_telefonico: document.getElementById("telefonoResponsable").value,
      rol: document.getElementById("rolResponsable").value,
      contraseña: document.getElementById("passwordResponsable").value,
      estado: document.getElementById("estadoResponsable").value,
    }

    try {
      // Enviar a la API
      const response = await fetch(`${API_URL}/usuario`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nuevoResponsable),
      })

      if (!response.ok) {
        throw new Error(`Error al agregar responsable: ${response.status}`)
      }

      const usuario = await response.json()

      // Agregar a la lista de responsables
      const option = document.createElement("option")
      option.value = usuario.id_usuario
      option.textContent = `${usuario.nombre} (${usuario.rol})`
      responsableSelect.appendChild(option)

      // Seleccionar el nuevo responsable
      responsableSelect.value = usuario.id_usuario

      // Cerrar modal y limpiar formulario
      cerrarModal(responsableModal)
      responsableForm.reset()

      // Disparar evento change para validar formulario
      responsableSelect.dispatchEvent(new Event("change"))
      
      // Mostrar notificación de éxito
      mostrarNotificacion("Responsable agregado exitosamente", "exito")
    } catch (error) {
      console.error("Error al agregar responsable:", error)
      mostrarNotificacion("Error al agregar responsable. Intente nuevamente.", "error")
    }
  }

  // Enviar formulario de cultivo
  async function enviarFormularioCultivo(e) {
    e.preventDefault()

    const nuevoCultivo = {
      nombre: document.getElementById("nombreCultivo").value,
      descripcion: document.getElementById("descripcionCultivo").value,
      fecha_plantacion: document.getElementById("fechaPlantacionCultivo").value,
      fecha_cosecha: document.getElementById("fechaCosechaCultivo").value,
      tipo: document.getElementById("tipoCultivo").value,
      clima_ideal: document.getElementById("climaIdealCultivo").value,
      tipo_suelo: document.getElementById("tipoSueloCultivo").value,
    }

    try {
      // Enviar a la API
      const response = await fetch(`${API_URL}/cultivos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nuevoCultivo),
      })

      if (!response.ok) {
        throw new Error(`Error al agregar cultivo: ${response.status}`)
      }

      const cultivo = await response.json()

      // Agregar a la lista de cultivos
      const option = document.createElement("option")
      option.value = cultivo.id_cultivo
      option.textContent = `${cultivo.nombre} (${cultivo.tipo})`
      cultivoSelect.appendChild(option)

      // Seleccionar el nuevo cultivo
      cultivoSelect.value = cultivo.id_cultivo

      // Cerrar modal y limpiar formulario
      cerrarModal(cultivoModal)
      cultivoForm.reset()

      // Disparar evento change para validar formulario
      cultivoSelect.dispatchEvent(new Event("change"))
      
      // Mostrar notificación de éxito
      mostrarNotificacion("Cultivo agregado exitosamente", "exito")
    } catch (error) {
      console.error("Error al agregar cultivo:", error)
      mostrarNotificacion("Error al agregar cultivo. Intente nuevamente.", "error")
    }
  }

  // Enviar formulario de ciclo de cultivo
  async function enviarFormularioCiclo(e) {
    e.preventDefault()

    const nuevoCiclo = {
      nombre_ciclo: document.getElementById("nombreCiclo").value,
      descripcion: document.getElementById("descripcionCiclo").value,
      novedades: document.getElementById("novedadesCiclo").value,
      fecha_plantacion: document.getElementById("fechaPlantacionCiclo").value,
      fecha_cosecha: document.getElementById("fechaCosechaCiclo").value,
      estado: document.getElementById("estadoCiclo").value,
    }

    try {
      // Enviar a la API
      const response = await fetch(`${API_URL}/ciclo-cultivo`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nuevoCiclo),
      })

      if (!response.ok) {
        throw new Error(`Error al agregar ciclo de cultivo: ${response.status}`)
      }

      const ciclo = await response.json()

      // Agregar a la lista de ciclos
      const option = document.createElement("option")
      option.value = ciclo.id_ciclo
      option.textContent = `${ciclo.nombre_ciclo} (${ciclo.estado})`
      cicloCultivoSelect.appendChild(option)

      // Seleccionar el nuevo ciclo
      cicloCultivoSelect.value = ciclo.id_ciclo

      // Cerrar modal y limpiar formulario
      cerrarModal(cicloModal)
      cicloForm.reset()

      // Disparar evento change para validar formulario
      cicloCultivoSelect.dispatchEvent(new Event("change"))
      
      // Mostrar notificación de éxito
      mostrarNotificacion("Ciclo de cultivo agregado exitosamente", "exito")
    } catch (error) {
      console.error("Error al agregar ciclo de cultivo:", error)
      mostrarNotificacion("Error al agregar ciclo de cultivo. Intente nuevamente.", "error")
    }
  }

  // Enviar formulario de sensor
  async function enviarFormularioSensor(e) {
    e.preventDefault()

    const nuevoSensor = {
      nombre: document.getElementById("nombreSensor").value,
      descripcion: document.getElementById("descripcionSensor").value,
      estado_conexion: document.getElementById("estadoConexionSensor").value,
      fecha_instalacion: document.getElementById("fechaInstalacionSensor").value,
      imagen: document.getElementById("imagenSensor").value,
      ubicacion: document.getElementById("ubicacionSensor").value,
      tipo: document.getElementById("tipoSensor").value,
    }

    try {
      // Enviar a la API
      const response = await fetch(`${API_URL}/sensores`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nuevoSensor),
      })

      if (!response.ok) {
        throw new Error(`Error al agregar sensor: ${response.status}`)
      }

      const sensor = await response.json()

      // Agregar a la lista de sensores
      const option = document.createElement("option")
      option.value = sensor.id_sensor
      option.textContent = `${sensor.nombre} (${sensor.tipo}) - ${sensor.estado_conexion}`
      option.dataset.tipo = sensor.tipo
      sensorSelect.appendChild(option)

      // Cerrar modal y limpiar formulario
      cerrarModal(sensorModal)
      sensorForm.reset()

      sensorSelect.value = ""
      
      // Mostrar notificación de éxito
      mostrarNotificacion("Sensor agregado exitosamente", "exito")
    } catch (error) {
      console.error("Error al agregar sensor:", error)
      mostrarNotificacion("Error al agregar sensor. Intente nuevamente.", "error")
    }
  }

  // Enviar formulario de insumo
  async function enviarFormularioInsumo(e) {
    e.preventDefault()

    const nuevoInsumo = {
      nombre: document.getElementById("nombreInsumo").value,
      descripcion: document.getElementById("descripcionInsumo").value,
      tipo: document.getElementById("tipoInsumo").value,
      fecha_adquisicion: document.getElementById("fechaAdquisicionInsumo").value,
      precio: Number.parseFloat(document.getElementById("precioInsumo").value),
      stock_inicial: Number.parseInt(document.getElementById("stockInicialInsumo").value),
      proveedor: document.getElementById("proveedorInsumo").value,
      contacto_proveedor: document.getElementById("contactoProveedorInsumo").value,
      observaciones: document.getElementById("observacionesInsumo").value,
    }

    try {
      // Enviar a la API
      const response = await fetch(`${API_URL}/insumo`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nuevoInsumo),
      })

      if (!response.ok) {
        throw new Error(`Error al agregar insumo: ${response.status}`)
      }

      const insumo = await response.json()

      // Agregar a la lista de insumos
      const option = document.createElement("option")
      option.value = insumo.id_insumo
      option.textContent = `${insumo.nombre} (${insumo.tipo}) - $${insumo.precio}`
      option.dataset.precio = insumo.precio
      insumoSelect.appendChild(option)

      // Cerrar modal y limpiar formulario
      cerrarModal(insumoModal)
      insumoForm.reset()

      insumoSelect.value = ""
      
      // Mostrar notificación de éxito
      mostrarNotificacion("Insumo agregado exitosamente", "exito")
    } catch (error) {
      console.error("Error al agregar insumo:", error)
      mostrarNotificacion("Error al agregar insumo. Intente nuevamente.", "error")
    }
  }

  // Enviar formulario de producción
  async function enviarFormularioProduccion(e) {
    e.preventDefault()

    // Validar formulario
    if (
      !validarNombreProduccion() ||
      !validarFechaFin() ||
      sensoresSeleccionados.length === 0 ||
      insumosSeleccionados.length === 0
    ) {
      mostrarNotificacion("Por favor, complete todos los campos requeridos correctamente.", "advertencia")
      return
    }

    const nuevaProduccion = {
      nombre: nombreProduccionInput.value,
      cultivo_id: Number.parseInt(cultivoSelect.value),
      responsable_general: responsableSelect.options[responsableSelect.selectedIndex].textContent.split(" (")[0],
      fecha_inicio: fechaInicioInput.value,
      fecha_fin: fechaFinInput.value,
      id_responsable: responsableSelect.value,
      id_ciclo: cicloCultivoSelect.value,
      sensores: sensoresSeleccionados.map((s) => s.id),
      insumos: insumosSeleccionados.map((i) => i.id),
      inversion: inversionInput.value.replace("$", ""),
      meta: metaInput.value.replace("$", ""),
    }

    try {
      // Enviar a la API
      const response = await fetch(`${API_URL}/producciones`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nuevaProduccion),
      })

      if (!response.ok) {
        throw new Error(`Error al crear producción: ${response.status}`)
      }

      mostrarNotificacion("Producción creada exitosamente", "exito")

      // Limpiar formulario
      produccionForm.reset()
      sensoresSeleccionados = []
      insumosSeleccionados = []
      sensoresSeleccionadosDiv.innerHTML = ""
      insumosSeleccionadosDiv.innerHTML = ""


      // Establecer fecha actual
      fechaInicioInput.value = new Date().toISOString().split("T")[0]


      // Deshabilitar botón crear
      crearBtn.disabled = true
    } catch (error) {
      console.error("Error al crear producción:", error)
      mostrarNotificacion("Error al crear producción: no hay suficiente stock")
    }
  }

  // Guardar borrador
  function guardarBorrador() {
    const borrador = {
      nombre: nombreProduccionInput.value,
      cultivo_id: cultivoSelect.value,
      ciclo_cultivo_id: cicloCultivoSelect.value,
      responsable_id: responsableSelect.value,
      sensores: sensoresSeleccionados,
      insumos: insumosSeleccionados,
      fecha_inicio: fechaInicioInput.value,
      fecha_fin: fechaFinInput.value,
    }

    // Guardar en localStorage
    localStorage.setItem("borrador_produccion", JSON.stringify(borrador))

    mostrarNotificacion("Borrador guardado exitosamente", "exito")
  }
  
})
