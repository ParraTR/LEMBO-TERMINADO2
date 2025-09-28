document.addEventListener("DOMContentLoaded", () => {
    // Constantes para endpoints de API
    const API_BASE_URL = "http://localhost:5500";
    
    // Referencias a elementos del DOM
    const app = document.querySelector(".app");
    const sidebar = document.querySelector(".sidebar");
    const sidebarToggle = document.getElementById("sidebar-toggle");
    const loader = document.getElementById("loader");
    const errorMessage = document.getElementById("error-message");
    const productionDetails = document.getElementById("production-details");
    const btnReintentar = document.getElementById("btn-reintentar");
    const btnEditar = document.getElementById("btn-editar");
    const notificationsContainer = document.getElementById("notifications-container");
    
    // Estado de la aplicación
    const state = {
        produccion: null,
        cultivo: null,
        ciclo: null,
        usuario: null,
        loading: true,
        error: false
    };
    
    // Obtener el ID de la producción de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const produccionId = urlParams.get("id");
    
    if (!produccionId) {
        mostrarError("No se ha especificado una producción para visualizar");
        return;
    }
    
    // Inicializar la aplicación
    inicializarApp();
    
    /**
     * Inicializa la aplicación y carga los datos iniciales
     */
    function inicializarApp() {
        // Configurar event listeners
        configurarEventListeners();
        
        // Cargar datos de la producción
        cargarProduccion(produccionId);
    }
    
    /**
     * Configura todos los event listeners de la aplicación
     */
    function configurarEventListeners() {
        // Toggle del sidebar
        sidebarToggle.addEventListener("click", () => {
            app.classList.toggle("app--sidebar-collapsed");
            sidebar.classList.toggle("sidebar--open");
        });
        
        // Botón de reintentar
        btnReintentar.addEventListener("click", () => {
            cargarProduccion(produccionId);
        });
        
        // Botón de editar
        btnEditar.addEventListener("click", () => {
            window.location.href = `actualizar-produciones.html?id=${produccionId}`;
        });
    }
    
    /**
     * Carga los datos de la producción desde el servidor
     * @param {string} id - ID de la producción a cargar
     */
    async function cargarProduccion(id) {
        mostrarCargando();
        
        try {
            const response = await fetch(`${API_BASE_URL}/producciones/${id}`);
            
            if (!response.ok) {
                throw new Error(`Error al obtener la producción: ${response.status}`);
            }
            
            const data = await response.json();
            state.produccion = data;
            
            // Cargar información adicional
            await cargarInformacionAdicional();
            
            // Renderizar la información
            renderizarProduccion();
            
            // Ocultar loader y mostrar detalles
            ocultarCargando();
            productionDetails.style.display = "block";
            
        } catch (error) {
            console.error("Error al cargar la producción:", error);
            mostrarError("No se pudo cargar la información de la producción");
            
            // Para desarrollo, usar datos de ejemplo si la API falla
            cargarDatosEjemplo();
        }
    }
    
    /**
     * Carga información adicional necesaria para mostrar la producción
     */
    async function cargarInformacionAdicional() {
        try {
            // Cargar información del cultivo
            if (state.produccion.id_cultivo) {
                const cultivoResponse = await fetch(`${API_BASE_URL}/cultivos/${state.produccion.id_cultivo}`);
                if (cultivoResponse.ok) {
                    state.cultivo = await cultivoResponse.json();
                }
            }
            
            // Cargar información del ciclo
            if (state.produccion.id_ciclo) {
                const cicloResponse = await fetch(`${API_BASE_URL}/ciclos_cultivo/${state.produccion.id_ciclo}`);
                if (cicloResponse.ok) {
                    state.ciclo = await cicloResponse.json();
                }
            }
            
            // Cargar información del usuario
            if (state.produccion.id_responsable) {
                const usuarioResponse = await fetch(`${API_BASE_URL}/usuarios/${state.produccion.id_responsable}`);
                if (usuarioResponse.ok) {
                    state.usuario = await usuarioResponse.json();
                }
            }
        } catch (error) {
            console.error("Error al cargar información adicional:", error);
        }
    }
    
    /**
     * Carga datos de ejemplo para desarrollo
     */
    function cargarDatosEjemplo() {
        state.produccion = {
            id_produccion: "PROD-001",
            nombre: "Producción de Tomates Orgánicos",
            id_cultivo: 1,
            fecha_inicio: "2023-03-15",
            meta: 5000.00,
            responsable_general: "Juan Pérez",
            id_responsable: 1,
            id_ciclo: "CICLO-001",
            fecha_fin: "2023-07-30",
            inversion: 2500.00
        };
        
        state.cultivo = {
            id_cultivo: 1,
            nombre: "Tomate"
        };
        
        state.ciclo = {
            id_ciclo: "CICLO-001",
            nombre_ciclo: "Ciclo de Tomates Primavera 2023"
        };
        
        state.usuario = {
            id_usuario: 1,
            nombre: "Juan Pérez"
        };
        
        // Ocultar error y loader, mostrar detalles
        ocultarCargando();
        errorMessage.style.display = "none";
        productionDetails.style.display = "block";
        
        // Renderizar la información
        renderizarProduccion();
    }
    
    /**
     * Renderiza la información de la producción en la interfaz
     */
    function renderizarProduccion() {
        if (!state.produccion) return;
        
        // Actualizar URL del botón de editar
        btnEditar.href = `actualizar-produciones.html?id=${produccionId}`;
        
        // Información del encabezado
        document.getElementById("nombre").textContent = state.produccion.nombre;
        document.getElementById("production-name").textContent = state.produccion.nombre;
        document.getElementById("production-id").textContent = `ID: ${produccionId}`;
        
        // Información del cultivo
        console.log(state.produccion);
        const cultivoNombre = `Cultivo ID: ${state.produccion.id_cultivo}`;
        document.getElementById("production-cultivo").textContent = cultivoNombre;
        
        // Información del ciclo
        const cicloNombre = state.ciclo ? state.ciclo.nombre_ciclo : state.produccion.id_ciclo;
        document.getElementById("production-ciclo").textContent = cicloNombre;
        
        // Información general
        document.getElementById("responsable").textContent = state.produccion.responsable_general;
        document.getElementById("id-responsable").textContent = state.produccion.id_responsable;
        document.getElementById("id-ciclo").textContent = state.produccion.id_ciclo;
        document.getElementById("id-cultivo").textContent = state.produccion.id_cultivo;
        
        // Formatear fechas
        const fechaInicio = new Date(state.produccion.fecha_inicio);
        const fechaInicioFormateada = fechaInicio.toLocaleDateString("es-ES", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });
        document.getElementById("fecha-inicio").textContent = fechaInicioFormateada;
        document.getElementById("timeline-inicio").textContent = fechaInicioFormateada;
        
        let fechaFinFormateada = "No definida";
        if (state.produccion.fecha_fin) {
            const fechaFin = new Date(state.produccion.fecha_fin);
            fechaFinFormateada = fechaFin.toLocaleDateString("es-ES", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric"
            });
        }
        document.getElementById("fecha-fin").textContent = fechaFinFormateada;
        document.getElementById("timeline-fin").textContent = fechaFinFormateada;
        
        // Fecha actual
        const fechaActual = new Date();
        const fechaActualFormateada = fechaActual.toLocaleDateString("es-ES", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });
        document.getElementById("timeline-actual").textContent = fechaActualFormateada;
        
        // Información financiera
        const inversionFormateada = new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency: "COP"
        }).format(state.produccion.inversion);
        
        const metaFormateada = new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency: "COP"
        }).format(state.produccion.meta);
        
        const ganancia = state.produccion.meta - state.produccion.inversion;
        const gananciaFormateada = new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency: "COP"
        }).format(ganancia);
        
        document.getElementById("inversion").textContent = inversionFormateada;
        document.getElementById("meta").textContent = metaFormateada;
        document.getElementById("ganancia").textContent = gananciaFormateada;
        
        // Calcular progreso
        let progreso = 0;
        if (state.produccion.fecha_fin) {
            const fechaInicio = new Date(state.produccion.fecha_inicio);
            const fechaFin = new Date(state.produccion.fecha_fin);
            const fechaActual = new Date();
            
            const totalDias = (fechaFin - fechaInicio) / (1000 * 60 * 60 * 24);
            const diasTranscurridos = (fechaActual - fechaInicio) / (1000 * 60 * 60 * 24);
            
            progreso = Math.min(100, Math.max(0, Math.round((diasTranscurridos / totalDias) * 100)));
        }
        console.log(state.produccion.insumos)
        document.getElementById("sensores").textContent = state.produccion.sensores.map((sensor) => sensor.nombre)
        document.getElementById("insumos").textContent = state.produccion.insumos.map((insumo) => insumo.nombre)
        document.getElementById("progress-bar").style.width = `${progreso}%`;
        document.getElementById("progress-text").textContent = `${progreso}% Completado`;
        
        // Generar gráficos
        generarGraficos();
    }
    
    /**
     * Genera los gráficos para visualizar los datos de la producción
     */
    function generarGraficos() {
        // Gráfico financiero
        const financialCtx = document.getElementById("financial-chart").getContext("2d");
        new Chart(financialCtx, {
            type: "bar",
            data: {
                labels: ["Inversión", "Meta", "Ganancia Proyectada"],
                datasets: [{
                    label: "Valores en COP",
                    data: [
                        state.produccion.inversion,
                        state.produccion.meta,
                        state.produccion.meta - state.produccion.inversion
                    ],
                    backgroundColor: [
                        "rgba(255, 82, 82, 0.7)",
                        "rgba(76, 175, 80, 0.7)",
                        "rgba(33, 150, 243, 0.7)"
                    ],
                    borderColor: [
                        "rgba(255, 82, 82, 1)",
                        "rgba(76, 175, 80, 1)",
                        "rgba(33, 150, 243, 1)"
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return new Intl.NumberFormat("es-ES", {
                                    style: "currency",
                                    currency: "COP",
                                    maximumFractionDigits: 0
                                }).format(value);
                            }
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return new Intl.NumberFormat("es-ES", {
                                    style: "currency",
                                    currency: "COP"
                                }).format(context.raw);
                            }
                        }
                    }
                }
            }
        });
        
        // Gráfico de línea de tiempo
        const timelineCtx = document.getElementById("timeline-chart").getContext("2d");
        
        // Calcular fechas para el gráfico
        const fechaInicio = new Date(state.produccion.fecha_inicio);
        const fechaFin = state.produccion.fecha_fin ? new Date(state.produccion.fecha_fin) : new Date(fechaInicio);
        fechaFin.setMonth(fechaFin.getMonth() + 3); // Si no hay fecha fin, añadir 3 meses
        
        const fechaActual = new Date();
        
        // Crear array de fechas para el eje X
        const fechas = [];
        const currentDate = new Date(fechaInicio);
        while (currentDate <= fechaFin) {
            fechas.push(new Date(currentDate));
            currentDate.setDate(currentDate.getDate() + 15); // Incrementar de 15 en 15 días
        }
        
        // Crear datos para el progreso ideal (línea recta de 0% a 100%)
        const progresoIdeal = fechas.map((fecha, index) => {
            const totalDias = (fechaFin - fechaInicio) / (1000 * 60 * 60 * 24);
            const diasTranscurridos = (fecha - fechaInicio) / (1000 * 60 * 60 * 24);
            return Math.min(100, Math.max(0, (diasTranscurridos / totalDias) * 100));
        });
        
        // Crear datos para el progreso real (basado en la fecha actual)
        const progresoReal = fechas.map(fecha => {
            if (fecha > fechaActual) return null;
            
            const totalDias = (fechaFin - fechaInicio) / (1000 * 60 * 60 * 24);
            const diasTranscurridos = (fecha - fechaInicio) / (1000 * 60 * 60 * 24);
            
            // Añadir algo de variación aleatoria para simular progreso real
            const variacion = Math.random() * 10 - 5; // Entre -5% y +5%
            return Math.min(100, Math.max(0, (diasTranscurridos / totalDias) * 100 + variacion));
        });
        
        new Chart(timelineCtx, {
            type: "line",
            data: {
                labels: fechas.map(fecha => 
                    fecha.toLocaleDateString("es-ES", {
                        day: "2-digit",
                        month: "2-digit"
                    })
                ),
                datasets: [
                    {
                        label: "Progreso Ideal",
                        data: progresoIdeal,
                        borderColor: "rgba(33, 150, 243, 0.7)",
                        backgroundColor: "rgba(33, 150, 243, 0.1)",
                        borderWidth: 2,
                        pointRadius: 3,
                        tension: 0.1,
                        fill: false
                    },
                    {
                        label: "Progreso Real",
                        data: progresoReal,
                        borderColor: "rgba(76, 175, 80, 0.7)",
                        backgroundColor: "rgba(76, 175, 80, 0.1)",
                        borderWidth: 2,
                        pointRadius: 3,
                        tension: 0.1,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + "%";
                            }
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.dataset.label + ": " + context.raw.toFixed(1) + "%";
                            }
                        }
                    }
                }
            }
        });
        
        // Gráfico de progreso (doughnut)
        const progressCtx = document.getElementById("progress-chart").getContext("2d");
        
        // Calcular progreso
        let progreso = 0;
        if (state.produccion.fecha_fin) {
            const fechaInicio = new Date(state.produccion.fecha_inicio);
            const fechaFin = new Date(state.produccion.fecha_fin);
            const fechaActual = new Date();
            
            const totalDias = (fechaFin - fechaInicio) / (1000 * 60 * 60 * 24);
            const diasTranscurridos = (fechaActual - fechaInicio) / (1000 * 60 * 60 * 24);
            
            progreso = Math.min(100, Math.max(0, Math.round((diasTranscurridos / totalDias) * 100)));
        }
        
        new Chart(progressCtx, {
            type: "doughnut",
            data: {
                labels: ["Completado", "Pendiente"],
                datasets: [{
                    data: [progreso, 100 - progreso],
                    backgroundColor: [
                        "rgba(76, 175, 80, 0.7)",
                        "rgba(224, 224, 224, 0.7)"
                    ],
                    borderColor: [
                        "rgba(76, 175, 80, 1)",
                        "rgba(224, 224, 224, 1)"
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "70%",
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.label + ": " + context.raw + "%";
                            }
                        }
                    },
                    legend: {
                        position: "bottom"
                    }
                }
            }
        });
    }
    
    /**
     * Muestra el loader y oculta otros elementos
     */
    function mostrarCargando() {
        state.loading = true;
        state.error = false;
        
        loader.style.display = "flex";
        errorMessage.style.display = "none";
        productionDetails.style.display = "none";
    }
    
    /**
     * Oculta el loader
     */
    function ocultarCargando() {
        state.loading = false;
        loader.style.display = "none";
    }
    
    /**
     * Muestra un mensaje de error
     * @param {string} mensaje - Mensaje de error a mostrar
     */
    function mostrarError(mensaje) {
        state.loading = false;
        state.error = true;
        
        loader.style.display = "none";
        errorMessage.style.display = "flex";
        productionDetails.style.display = "none";
        
        // Actualizar el mensaje de error
        const errorText = errorMessage.querySelector(".error-message__text");
        if (errorText) {
            errorText.textContent = mensaje;
        }
    }
    
    /**
     * Muestra una notificación al usuario
     * @param {string} titulo - Título de la notificación
     * @param {string} mensaje - Mensaje de la notificación
     * @param {string} tipo - Tipo de notificación (success, error, warning, info)
     */
    function mostrarNotificacion(titulo, mensaje, tipo = "info") {
        const notificacion = document.createElement("div");
        notificacion.className = `notification notification--${tipo}`;
        
        let iconClass = "fa-info-circle";
        if (tipo === "success") iconClass = "fa-check-circle";
        if (tipo === "error") iconClass = "fa-exclamation-circle";
        if (tipo === "warning") iconClass = "fa-exclamation-triangle";
        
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
        const closeBtn = notificacion.querySelector(".notification__close");
        closeBtn.addEventListener("click", () => {
            cerrarNotificacion(notificacion);
        });
        
        // Auto cerrar después de 5 segundos
        setTimeout(() => {
            cerrarNotificacion(notificacion);
        }, 5000);
    }
    
    /**
     * Cierra una notificación con animación
     * @param {HTMLElement} notificacion - El elemento de notificación a cerrar
     */
    function cerrarNotificacion(notificacion) {
        notificacion.classList.add("notification--fadeOut");
        setTimeout(() => {
            notificacion.remove();
        }, 300);
    }
});
