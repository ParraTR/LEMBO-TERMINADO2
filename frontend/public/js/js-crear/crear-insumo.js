const insumoData = {
    nombre: '',
    descripcion: '',
    tipo: '',
    fecha_adquisicion: '',
    precio: '',
    stock_inicial: '',
    proveedor: '',
    contacto_proveedor: '',
    observaciones: ''
};

// Inputs
const formulario = document.querySelector('#formulario-insumo');
const inputs = {
    nombre: document.querySelector('#nombre'),
    descripcion: document.querySelector('#descripcion'),
    tipo: document.querySelector('#tipo'),
    fecha: document.querySelector('#fecha'),
    precio: document.querySelector('#precio'),
    stock: document.querySelector('#stock'),
    proveedor: document.querySelector('#proveedor'),
    contacto: document.querySelector('#contacto'),
    observaciones: document.querySelector('#observaciones')
};

// Listeners para inputs
Object.values(inputs).forEach(input => {
    input.addEventListener('input', actualizarDatos);
    input.addEventListener('change', actualizarDatos);
});

// Actualiza el objeto insumoData
function actualizarDatos(e) {
    const campo = e.target.id;
    let key = campo;

    if (campo === 'fecha') key = 'fecha_adquisicion';
    if (campo === 'stock') key = 'stock_inicial';
    if (campo === 'contacto') key = 'contacto_proveedor';

    insumoData[key] = e.target.value.trim();
}

// Enviar datos al servidor
function enviarDatos(insumoData) {
    fetch('http://localhost:5500/insumo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(insumoData)
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Error: ${response.status} ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            mostrarMensaje('Insumo guardado con éxito.', 'formulario__mensaje--exito');
            formulario.reset();
            Object.keys(insumoData).forEach(campo => insumoData[campo] = '');
        })
        .catch(error => {
            mostrarMensaje(`Error al guardar el insumo: ${error.message}`, 'formulario__mensaje--error');
        });
}

// Envío del formulario
formulario.addEventListener('submit', e => {
    e.preventDefault();

    const camposObligatorios = ['nombre', 'descripcion', 'tipo', 'fecha_adquisicion', 'precio', 'stock_inicial', 'proveedor', 'contacto_proveedor'];
    const camposIncompletos = camposObligatorios.some(campo => !insumoData[campo]);

    if (camposIncompletos) {
        mostrarMensaje('Por favor, complete todos los campos obligatorios.', 'formulario__mensaje--error');
        return;
    }

    enviarDatos(insumoData);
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
