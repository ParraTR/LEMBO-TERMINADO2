document.addEventListener('DOMContentLoaded', () => {
    // Identificar el formulario actual basado en el título de la página
    const pageTitle = document.title;
    const form = document.querySelector('form') || document.querySelector('.cicloForm') || document.querySelector('.crear-insumo__form');

    if (!form) return;

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        let formData = {};
        let endpoint = '';

        // Determinar el tipo de formulario y recopilar datos
        switch (pageTitle) {
            case 'Crear Ciclo de Cultivo':
                formData = {
                    id_ciclo: document.getElementById('id__ciclo').value,
                    nombre_ciclo: document.getElementById('nombre__ciclo').value,
                    descripcion: document.getElementById('descripcion').value,
                    novedades: document.getElementById('novedades').value,
                    fecha_plantacion: document.getElementById('fecha__plantacion').value,
                    fecha_cosecha: document.getElementById('fecha__cosecha').value,
                    estado: document.getElementById('estado').value
                };
                endpoint = 'ciclo-cultivo';
                break;

            case 'Crear Insumo':
                formData = {
                    nombre: document.getElementById('nombre').value,
                    descripcion: document.getElementById('descripcion').value,
                    tipo: document.getElementById('tipo').value,
                    fecha_adquisicion: document.getElementById('fecha').value,
                    precio: document.getElementById('precio').value,
                    stock_inicial: document.getElementById('stock').value,
                    proveedor: document.getElementById('proveedor').value,
                    contacto_proveedor: document.getElementById('contacto').value,
                    observaciones: document.getElementById('observaciones').value
                };
                endpoint = 'insumo';
                break;

            case 'Crear Cultivo':
                formData = {
                    nombre: document.getElementById('nombre').value,
                    descripcion: document.getElementById('descripcion').value,
                    fecha_plantacion: document.getElementById('fecha').value,
                    fecha_cosecha: document.getElementById('fecha__cosecha').value,
                    imagen: document.getElementById('imagen').value,
                    tipo: document.getElementById('tipo').value,
                    clima_ideal: document.getElementById('clima').value,
                    tipo_suelo: document.getElementById('suelo').value
                };
                endpoint = 'cultivo';
                break;

            case 'Crear Sensor':
                formData = {
                    id_sensor: document.querySelector('.id__sensor').value,
                    nombre: document.getElementById('nombre').value,
                    descripcion: document.getElementById('descripcion').value,
                    estado_conexion: document.getElementById('conexion').value,
                    fecha_instalacion: document.getElementById('fecha').value,
                    imagen: document.getElementById('imagen').value,
                    ubicacion: document.getElementById('ubicacion').value,
                    tipo: document.getElementById('tipo').value,
                    rango_operacion: document.getElementById('rango').value,
                    precision: document.getElementById('precision').value
                };
                endpoint = 'sensor';
                break;
        }

        try {
            const response = await fetch(`http://localhost:5501/${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                throw new Error(`Error al registrar ${pageTitle.toLowerCase()}`);
            }

            const result = await response.json();
            mostrarMensaje('success', `${pageTitle} registrado exitosamente`);
            form.reset();
            
        } catch (error) {
            console.error('Error:', error);
            mostrarMensaje('error', error.message);
        }
    });
});



