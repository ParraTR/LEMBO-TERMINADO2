document.addEventListener('DOMContentLoaded', () => {
    // Constantes para endpoints de API
    const API_BASE_URL = 'http://localhost:5500';
    
    // Obtener el ID del insumo de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const insumoId = urlParams.get('id');
    
    // Verificar que existe un ID válido
    if (!insumoId) {
        mostrarNotificacion('Error', 'No se ha especificado un ID de insumo válido', 'error');
        setTimeout(() => {
            window.location.href = 'listar-insumos.html';
        }, 3000);
        return;
    }
    
    // Referencias a elementos del DOM
    const insumoForm = document.getElementById('insumo-form');
    const profileImage = document.getElementById('profile-image');
    const profileImageContainer = document.getElementById('profile-image-container');
    const btnUploadImage = document.getElementById('btn-upload-image');
    const btnRemoveImage = document.getElementById('btn-remove-image');
    const imageUpload = document.getElementById('image-upload');
    const btnCancel = document.getElementById('btn-cancel');
    const btnSave = document.getElementById('btn-save');
    
    // Elementos de información de perfil
    const insumoName = document.getElementById('insumo-name');
    const insumoType = document.getElementById('insumo-type');
    const insumoIdDisplay = document.getElementById('insumo-id');
    const stockIndicator = document.getElementById('stock-indicator');
    const stockText = document.getElementById('stock-text');
    
    // Variables para almacenar datos
    let insumoData = null;
    let hasImageChanged = false;
    let newImageFile = null;
    let removeCurrentImage = false;
    
    // Cargar datos del insumo
    cargarDatosInsumo();
    
    // Event Listeners
    
    // Manejo de imagen del insumo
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
        window.location.href = 'listar-insumos.html';
    });
    
    // Envío del formulario
    insumoForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (validarFormulario()) {
            // Deshabilitar el botón de guardar para evitar múltiples envíos
            btnSave.disabled = true;
            btnSave.innerHTML = '<i class="fas fa-spinner fa-spin button__icon"></i><span class="button__text">Guardando...</span>';
            
            try {
                await guardarCambios();
                // Redirigir a la lista de insumos después de guardar exitosamente
                setTimeout(() => {
                    window.location.href = 'listar-insumos.html';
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
     * Carga los datos del insumo desde el servidor
     */
    async function cargarDatosInsumo() {
        try {
            const response = await fetch(`${API_BASE_URL}/insumo/${insumoId}`);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.mensaje || 'Error al obtener datos del insumo');
            }
            
            insumoData = await response.json();
            
            // Llenar el formulario con los datos
            llenarFormulario(insumoData.insumo);
            
            // Actualizar la información del perfil
            actualizarInfoPerfil(insumoData.insumo);
            
        } catch (error) {
            console.error('Error al cargar datos del insumo:', error);
            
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
            id_insumo: insumoId,
            nombre: "Fertilizante Orgánico Premium",
            descripcion: "Fertilizante orgánico de alta calidad para cultivos de hortalizas",
            tipo: "fertilizante",
            fecha_adquisicion: "2023-03-15",
            precio: 45000,
            stock_inicial: 100,
            stock_actual: 75,
            proveedor: "AgroOrgánicos S.A.",
            contacto_proveedor: "contacto@agroorganicos.com / 315-789-4562",
            observaciones: "Almacenar en lugar fresco y seco. Fecha de vencimiento: 15/03/2025",
            imagen: null,
            fecha_creacion: "2023-03-10T08:30:00"
        };
        
        insumoData = datoEjemplo;
        
        // Llenar el formulario con los datos de ejemplo
        llenarFormulario(insumoData);
        
        // Actualizar la información del perfil
        actualizarInfoPerfil(insumoData);
    }
    
    /**
     * Llena el formulario con los datos del insumo
     * @param {Object} data - Datos del insumo
     */
    function llenarFormulario(data) {
        document.getElementById('nombre').value = data.nombre || '';
        document.getElementById('tipo').value = data.tipo || '';
        document.getElementById('fecha_adquisicion').value = formatearFechaInput(data.fecha_adquisicion) || '';
        document.getElementById('precio').value = data.precio || '';
        document.getElementById('stock_inicial').value = data.stock_inicial || '';
        document.getElementById('stock_actual').value = data.stock_actual || data.stock_inicial || '';
        document.getElementById('proveedor').value = data.proveedor || '';
        document.getElementById('contacto_proveedor').value = data.contacto_proveedor || '';
        document.getElementById('descripcion').value = data.descripcion || '';
        document.getElementById('observaciones').value = data.observaciones || '';
        
        // Imagen del insumo
        if (data.imagen) {
            profileImage.src = data.imagen;
        } else {
            profileImage.src = 'placeholder.svg';
        }
    }
    
    /**
     * Actualiza la información visual del perfil del insumo
     * @param {Object} data - Datos del insumo
     */
    function actualizarInfoPerfil(data) {
        insumoName.textContent = data.nombre || 'Insumo';
        
        // Mostrar tipo de insumo con primera letra en mayúscula
        const tipoFormateado = data.tipo ? data.tipo.charAt(0).toUpperCase() + data.tipo.slice(1) : 'No especificado';
        insumoType.textContent = tipoFormateado;
        
        insumoIdDisplay.textContent = `ID: ${data.id_insumo || 'N/A'}`;
        
        // Determinar estado del stock
        const stockActual = data.stock_actual || data.stock_inicial || 0;
        const stockInicial = data.stock_inicial || 0;
        const porcentajeStock = (stockActual / stockInicial) * 100;
        
        let estadoStock = 'agotado';
        if (porcentajeStock > 75) {
            estadoStock = 'alto';
        } else if (porcentajeStock > 25) {
            estadoStock = 'medio';
        } else if (porcentajeStock > 0) {
            estadoStock = 'bajo';
        }
        
        stockIndicator.className = 'stock-indicator ' + estadoStock;
        stockText.textContent = `Stock: ${stockActual} unidades`;
    }
    
    /**
     * Valida el formulario antes de enviar
     * @returns {boolean} - Indica si el formulario es válido
     */
    function validarFormulario() {
        // Validar campos requeridos
        const camposRequeridos = [
            'nombre', 'tipo', 'fecha_adquisicion', 'precio', 'stock_inicial', 'proveedor', 'contacto_proveedor', 'descripcion'
        ];
        
        for (const campo of camposRequeridos) {
            const elemento = document.getElementById(campo);
            if (!elemento.value.trim()) {
                mostrarNotificacion('Error', `El campo ${campo.replace('_', ' ')} es obligatorio`, 'error');
                elemento.focus();
                return false;
            }
        }
        
        // Validar que el precio sea un número positivo
        const precio = parseFloat(document.getElementById('precio').value);
        if (isNaN(precio) || precio <= 0) {
            mostrarNotificacion('Error', 'El precio debe ser un número positivo', 'error');
            document.getElementById('precio').focus();
            return false;
        }
        
        // Validar que el stock inicial sea un número entero positivo
        const stockInicial = parseInt(document.getElementById('stock_inicial').value);
        if (isNaN(stockInicial) || stockInicial < 0) {
            mostrarNotificacion('Error', 'El stock inicial debe ser un número entero positivo', 'error');
            document.getElementById('stock_inicial').focus();
            return false;
        }
        
        // Validar que el stock actual sea un número entero positivo
        const stockActual = parseInt(document.getElementById('stock_actual').value);
        if (document.getElementById('stock_actual').value && (isNaN(stockActual) || stockActual < 0)) {
            mostrarNotificacion('Error', 'El stock actual debe ser un número entero positivo', 'error');
            document.getElementById('stock_actual').focus();
            return false;
        }
        
        return true;
    }
    
    /**
     * Guarda los cambios del insumo en el servidor
     */
    async function guardarCambios() {
        try {
            // Recopilar datos del formulario como un objeto
            const datos = {
                id_insumo: insumoId,
                nombre: document.getElementById('nombre').value,
                tipo: document.getElementById('tipo').value,
                fecha_adquisicion: document.getElementById('fecha_adquisicion').value,
                precio: parseFloat(document.getElementById('precio').value),
                stock_inicial: parseInt(document.getElementById('stock_inicial').value),
                stock_actual: parseInt(document.getElementById('stock_actual').value || document.getElementById('stock_inicial').value),
                proveedor: document.getElementById('proveedor').value,
                contacto_proveedor: document.getElementById('contacto_proveedor').value,
                descripcion: document.getElementById('descripcion').value,
                observaciones: document.getElementById('observaciones').value,
                imagen: 'nueva_imagen.jpg' 
            };
            
            // Aquí se enviarían los datos al servidor
            const response = await fetch(`${API_BASE_URL}/insumo/${insumoId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(datos)
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Error al actualizar los datos del insumo');
            }
            
            const responseData = await response.json();
            
            mostrarNotificacion('Éxito', 'Los datos del insumo han sido actualizados correctamente', 'success');
            
            if (responseData.insumo) {
                insumoData = responseData.insumo;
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