const usuarioData = {
    rol: '',
    tipo_documento: '',
    numero_documento: '',
    nombre: '',
    email: '',
    confirmacion_correo: '',
    contraseña: '',
    numero_telefonico: '',
    estado: ''
};

// Inputs
const formulario = document.querySelector('#formularioUsuario');
const inputs = {
    rol: document.querySelector('[name="rol"]'),
    tipo_documento: document.querySelector('[name="tipo_documento"]'),
    numero_documento: document.querySelector('[name="numero_documento"]'),
    nombre: document.querySelector('[name="nombre"]'),
    email: document.querySelector('[name="email"]'),
    confirmacion_correo: document.querySelector('[name="confirmacion_correo"]'),
    contraseña: document.querySelector('[name="contraseña"]'),
    numero_telefonico: document.querySelector('[name="numero_telefonico"]'),
    estado: document.querySelector('[name="estado"]')
};

// Listeners para inputs
Object.values(inputs).forEach(input => {
    input.addEventListener('input', actualizarDatos);
    input.addEventListener('change', actualizarDatos);
});

// Actualiza el objeto usuarioData
function actualizarDatos(e) {
    const campo = e.target.name;
    usuarioData[campo] = e.target.value.trim();
}

// Enviar datos al servidor
function enviarDatos(usuarioData) {
    fetch('http://localhost:5500/usuario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(usuarioData)
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Error: ${response.status} ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            mostrarMensaje('Usuario registrado con éxito.', 'formulario__mensaje--exito');
            formulario.reset();
            Object.keys(usuarioData).forEach(campo => usuarioData[campo] = '');
        })
        .catch(error => {
            mostrarMensaje(`Error al registrar el usuario: ${error.message}`, 'formulario__mensaje--error');
        });
}

// Envío del formulario
formulario.addEventListener('submit', e => {
    e.preventDefault();

    const camposObligatorios = ['rol', 'tipo_documento', 'numero_documento', 'nombre', 'email', 'confirmacion_correo', 'contraseña', 'numero_telefonico', 'estado'];
    const camposIncompletos = camposObligatorios.some(campo => !usuarioData[campo]);

    if (camposIncompletos) {
        mostrarMensaje('Por favor, complete todos los campos obligatorios.', 'formulario__mensaje--error');
        return;
    }

    // Validación de confirmación de correo
    if (usuarioData.email !== usuarioData.confirmacion_correo) {
        mostrarMensaje('Los correos no coinciden.', 'formulario__mensaje--error');
        return;
    }

    enviarDatos(usuarioData);
});

// Mostrar mensajes visuales (éxito o error)
function mostrarMensaje(mensaje, clase) {
    const parrafo = document.createElement('p');
    parrafo.textContent = mensaje;
    parrafo.classList.add('formulario__mensaje', clase);

    formulario.appendChild(parrafo);

    setTimeout(() => {
        parrafo.remove();
    }, 4000);
}
