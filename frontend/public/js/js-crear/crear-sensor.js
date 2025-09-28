const sensorData = {
    nombre: '',
    id_sensor: '',
    estado_conexion: '',
    descripcion: '',
    fecha_instalacion: '',
    imagen: '',
    ubicacion: '',
    tipo: ''
};

const sensorForm = document.querySelector('#sensorForm');
const mensaje = document.querySelector('#formulario__mensaje');

document.querySelectorAll('input, textarea, select').forEach(el => {
    el.addEventListener('input', actualizarDatos);
});

function actualizarDatos(e) {
    const { name, value, files, type } = e.target;
    if (type === 'file') {
        sensorData[name] = files[0];
    } else {
        sensorData[name] = value;
    }
}

sensorForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    mensaje.innerHTML = '';

    const camposRequeridos = Object.keys(sensorData).filter(key => key !== 'imagen');
    const camposVacios = camposRequeridos.filter(campo => !sensorData[campo]);

    if (camposVacios.length > 0) {
        mensaje.innerHTML = `<div class="error">Los siguientes campos son obligatorios: ${camposVacios.join(', ')}.</div>`;
        return;
    }

    try {
        sensorData.imagen = "cosas.png"; 
        console.log('Contenido de formData antes de enviar:', sensorData);
        const res = await fetch('http://localhost:5500/sensores', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json' // Añade este encabezado
            },
            body: JSON.stringify(sensorData)
        });

        const data = await res.json();

        if (res.ok) {
            mensaje.innerHTML = `<div class="correcto">sensor creado correctamente</div>`;
            setTimeout(() => {
                sensorForm.reset();
                Object.keys(sensorData).forEach(key => sensorData[key] = key === 'imagen' ? null : ''); // Resetea sensorData
                mensaje.innerHTML = '';
            }, 3000);
        } else {
            mensaje.innerHTML = `<div class="error">${data.error || 'Error al guardar el sensor.'}</div>`;
        }
    } catch (error) {
        console.error('Error en la petición:', error);
        mensaje.innerHTML = `<div class="error">Error de conexión con el servidor.</div>`;
    }
});