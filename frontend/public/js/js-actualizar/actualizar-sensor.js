document.addEventListener('DOMContentLoaded', () => {
    // Constantes para endpoints de API
    const API_BASE_URL = 'http://localhost:5500';
    
    // Obtener el ID del sensor de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const sensorId = urlParams.get('id');
    
    // Verificar que existe un ID válido
    if (!sensorId) {
        mostrarNotificacion('Error', 'No se ha especificado un ID de sensor válido', 'error');
        setTimeout(() => {
            window.location.href = 'listar-sensor.html';
        }, 3000);
        return;
    }
    
    // Referencias a elementos del DOM
    const sensorForm = document.getElementById('sensor-form');
    const profileImage = document.getElementById('profile-image');
    const profileImageContainer = document.getElementById('profile-image-container');
    const btnUploadImage = document.getElementById('btn-upload-image');
    const btnRemoveImage = document.getElementById('btn-remove-image');
    const imageUpload = document.getElementById('image-upload');
    const btnCancel = document.getElementById('btn-cancel');
    const btnSave = document.getElementById('btn-save');
    
    // Elementos de información de perfil
    const sensorName = document.getElementById('sensor-name');
    const sensorType = document.getElementById('sensor-type');
    const sensorIdDisplay = document.getElementById('sensor-id');
    const statusIndicator = document.getElementById('status-indicator');
    const statusText = document.getElementById('status-text');
    
    // Variables para almacenar datos
    let sensorData = null;
    let hasImageChanged = false;
    let newImageFile = null;
    let removeCurrentImage = false;
    
    // Cargar datos del sensor
    cargarDatosSensor();
    
    // Event Listeners
    
    // Manejo de imagen del sensor
    profileImageContainer.addEventListener('click', () => {
        imageUpload.click();
    });
    
    btnUploadImage.addEventListener('click', () => {
        imageUpload.click();
    });
    
    imageUpload.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            
            // Validar que sea una imagen
            if (!file.type.match('image.*')) {
                mostrarNotificacion('Error', 'El archivo seleccionado no es una imagen válida', 'error');
                return;
            }
            
            // Validar tamaño (máximo 2MB)
            if (file.size > 2 * 1024 * 1024) {
                mostrarNotificacion('Error', 'La imagen no debe superar los 2MB', 'error');
                return;
            }
            
            const reader = new FileReader();
            
            reader.onload = (e) => {
                profileImage.src = e.target.result;
                hasImageChanged = true;
                newImageFile = file;
                removeCurrentImage = false;
            };
            
            reader.readAsDataURL(file);
        }
    });
    
    btnRemoveImage.addEventListener('click', () => {
        profileImage.src = 'placeholder.svg';
        hasImageChanged = true;
        newImageFile = null;
        removeCurrentImage = true;
        imageUpload.value = '';
    });
    
    // Botones de acción
    btnCancel.addEventListener('click', () => {
        window.location.href = 'listar-sensor.html';
    });
    
    // Envío del formulario
    sensorForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (validarFormulario()) {
            // Deshabilitar el botón de guardar para evitar múltiples envíos
            btnSave.disabled = true;
            btnSave.innerHTML = '<i class="fas fa-spinner fa-spin button__icon"></i><span class="button__text">Guardando...</span>';
            
            try {
                await guardarCambios();
                // Redirigir a la lista de sensores después de guardar exitosamente
                setTimeout(() => {
                    window.location.href = 'listar-sensor.html';
                }, 2000);
            } catch (error) {
                console.error('Error al guardar cambios:', error);
                // Reactivar el botón de guardar en caso de error
                btnSave.disabled = false;
                btnSave.innerHTML = '<i class="fas fa-save button__icon"></i><span class="button__text">Guardar cambios</span>';
            }
        }
    });
    
    // Funciones
    
    /**
     * Carga los datos del sensor desde el servidor
     */
    async function cargarDatosSensor() {
        try {
            const response = await fetch(`${API_BASE_URL}/sensores/${sensorId}`);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.mensaje || 'Error al obtener datos del sensor');
            }
            
            sensorData = await response.json();
            console.log(sensorData)
            // Llenar el formulario con los datos
            llenarFormulario(sensorData.sensor);
            
            // Actualizar la información del perfil
            actualizarInfoPerfil(sensorData.sensor);
            
        } catch (error) {
            console.error('Error al cargar datos del sensor:', error);
            
            // Para fines de demostración, cargar datos de ejemplo si falla la petición
            cargarDatosEjemplo();
            
            mostrarNotificacion('Advertencia', 'Se están mostrando datos de ejemplo', 'warning');
        }
    }
    
    /**
     * Carga datos de ejemplo para demostración
     */
    function cargarDatosEjemplo() {
        const datoEjemplo = {
            id: sensorId,
            nombre: "Sensor de Temperatura Sala Principal",
            id_sensor: "TEMP-001",
            estado_conexion: "conectado",
            descripcion: "Sensor de temperatura para monitoreo ambiental en la sala principal",
            fecha_instalacion: "2023-01-15",
            imagen: null,
            ubicacion: "Sala Principal",
            tipo: "temperatura",
            rango_operacion: "-10°C a 50°C",
            precision_sensor: "±0.5°C",
            fecha_creacion: "2023-01-10T10:30:00"
        };
        
        sensorData = datoEjemplo;
        
        // Llenar el formulario con los datos de ejemplo
        llenarFormulario(sensorData);
        
        // Actualizar la información del perfil
        actualizarInfoPerfil(sensorData);
    }
    
    /**
     * Llena el formulario con los datos del sensor
     * @param {Object} data - Datos del sensor
     */
    function llenarFormulario(data) {
        document.getElementById('nombre').value = data.nombre || '';
        document.getElementById('id_sensor').value = data.id_sensor || '';
        document.getElementById('tipo').value = data.tipo || '';
        document.getElementById('ubicacion').value = data.ubicacion || '';
        document.getElementById('fecha_instalacion').value = formatearFechaInput(data.fecha_instalacion) || '';
        document.getElementById('estado_conexion').value = data.estado_conexion || '';
        document.getElementById('descripcion').value = data.descripcion || '';
        
        // Imagen del sensor
        if (data.imagen) {
            profileImage.src = data.imagen;
        } else {
            profileImage.src = 'placeholder.svg';
        }
    }
    
    /**
     * Actualiza la información visual del perfil del sensor
     * @param {Object} data - Datos del sensor
     */
    function actualizarInfoPerfil(data) {
        sensorName.textContent = data.nombre || 'Sensor';
        
        // Mostrar tipo de sensor con primera letra en mayúscula
        const tipoFormateado = data.tipo ? data.tipo.charAt(0).toUpperCase() + data.tipo.slice(1) : 'No especificado';
        sensorType.textContent = tipoFormateado;
        
        sensorIdDisplay.textContent = `ID: ${data.id_sensor || 'N/A'}`;
        
        // Estado de conexión
        statusIndicator.className = 'status-indicator ' + data.estado_conexion;
        
        // Formatear texto de estado con primera letra en mayúscula
        const estadoFormateado = data.estado_conexion ? 
            data.estado_conexion.charAt(0).toUpperCase() + data.estado_conexion.slice(1) : 
            'Desconocido';
        statusText.textContent = estadoFormateado;
    }
    
    /**
     * Valida el formulario antes de enviar
     * @returns {boolean} - Indica si el formulario es válido
     */
    function validarFormulario() {
        // Validar campos requeridos
        const camposRequeridos = [
            'nombre', 'id_sensor', 'tipo', 'ubicacion', 'fecha_instalacion', 'estado_conexion', 'descripcion'
        ];
        
        for (const campo of camposRequeridos) {
            const elemento = document.getElementById(campo);
            if (!elemento.value.trim()) {
                mostrarNotificacion('Error', `El campo ${campo.replace('_', ' ')} es obligatorio`, 'error');
                elemento.focus();
                return false;
            }
        }
        
        // Validar ID del sensor (solo letras, números y guiones)
        const idSensor = document.getElementById('id_sensor').value;
        const idRegex = /^[a-zA-Z0-9\-]+$/;
        if (!idRegex.test(idSensor)) {
            mostrarNotificacion('Error', 'El ID del sensor solo debe contener letras, números y guiones', 'error');
            document.getElementById('id_sensor').focus();
            return false;
        }
        
        return true;
    }
    
    /**
     * Guarda los cambios del sensor en el servidor
     */
    async function guardarCambios() {
        try {
            // Recopilar datos del formulario como un objeto
            const datos = {
                id: sensorId,
                nombre: document.getElementById('nombre').value,
                id_sensor: document.getElementById('id_sensor').value,
                tipo: document.getElementById('tipo').value,
                ubicacion: document.getElementById('ubicacion').value,
                fecha_instalacion: document.getElementById('fecha_instalacion').value,
                estado_conexion: document.getElementById('estado_conexion').value,
                rango_operacion: document.getElementById('rango_operacion').value,
                precision_sensor: document.getElementById('precision_sensor').value,
                descripcion: document.getElementById('descripcion').value,
                imagen: 'nueva_imagen.jpg'
            };
            

        const response = await fetch(`${API_BASE_URL}/sensores/${sensorId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datos)
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Error al actualizar los datos del sensor');
        }

        const responseData = await response.json();

        mostrarNotificacion('Éxito', 'Los datos del sensor han sido actualizados correctamente', 'success');

        if (responseData.sensor) {
            sensorData = responseData.sensor;
        }
            
        } catch (error) {
            console.error('Error al guardar cambios:', error);
            mostrarNotificacion('Error', error.message || 'No se pudieron guardar los cambios', 'error');
            throw error;
        }
    }
    
    /**
     * Formatea una fecha para el input type="date"
     * @param {string} dateString - Fecha en formato string
     * @returns {string} - Fecha formateada YYYY-MM-DD
     */
    function formatearFechaInput(dateString) {
        if (!dateString) return '';
        
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '';
        
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        
        return `${year}-${month}-${day}`;
    }
    
    /**
     * Muestra una notificación al usuario
     * @param {string} titulo - Título de la notificación
     * @param {string} mensaje - Mensaje de la notificación
     * @param {string} tipo - Tipo de notificación (success, error, warning, info)
     */
    function mostrarNotificacion(titulo, mensaje, tipo = 'info') {
        const notificationsContainer = document.getElementById('notifications-container');
        
        const notificacion = document.createElement('div');
        notificacion.className = `notification notification--${tipo}`;
        
        let iconClass = 'fa-info-circle';
        if (tipo === 'success') iconClass = 'fa-check-circle';
        if (tipo === 'error') iconClass = 'fa-exclamation-circle';
        if (tipo === 'warning') iconClass = 'fa-exclamation-triangle';
        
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
        const closeBtn = notificacion.querySelector('.notification__close');
        closeBtn.addEventListener('click', () => {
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
        notificacion.classList.add('notification--fadeOut');
        setTimeout(() => {
            notificacion.remove();
        }, 300);
    }
});
