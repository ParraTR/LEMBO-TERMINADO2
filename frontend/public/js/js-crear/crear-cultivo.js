const cultivoForm = document.querySelector('form');

const cultivoData = {
    nombre: '',
    descripcion: '',
    fecha_plantacion: '',
    fecha_cosecha: '',
    tipo: '',
    clima_ideal: '',
    tipo_suelo: ''
};

// Inputs
const nombre = document.querySelector('#nombre');
const descripcion = document.querySelector('#descripcion');
const fechaPlantacion = document.querySelector('#fecha');
const fechaCosecha = document.querySelector('#fecha_cosecha');
const tipo = document.querySelector('#tipo');
const clima = document.querySelector('#clima');
const suelo = document.querySelector('#suelo');

// Eventos
nombre.addEventListener('input', actualizarDatos);
descripcion.addEventListener('input', actualizarDatos);
fechaPlantacion.addEventListener('input', actualizarDatos);
fechaCosecha.addEventListener('input', actualizarDatos);
tipo.addEventListener('change', actualizarDatos);
clima.addEventListener('input', actualizarDatos);
suelo.addEventListener('input', actualizarDatos);

// Submit
cultivoForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const {
        nombre,
        descripcion,
        fecha_plantacion,
        fecha_cosecha,
        tipo
    } = cultivoData;

    if (!nombre || !descripcion || !fecha_plantacion || !fecha_cosecha || !tipo) {
        mostrarError('Todos los campos obligatorios deben estar completos.');
        return;
    }

    if (new Date(fecha_plantacion) > new Date(fecha_cosecha)) {
        mostrarError('La fecha de plantación no puede ser mayor que la fecha de cosecha.');
        return;
    }

    console.log("Datos del cultivo a enviar:", cultivoData);

    fetch('http://localhost:5500/cultivos', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(cultivoData)
    })
    .then(res => {
        if (!res.ok) throw new Error('Error HTTP: ' + res.status);
        return res.json();
    })
    .then(data => {
        console.log('Cultivo guardado:', data);
        mostrarAlerta('Cultivo guardado exitosamente.');
        cultivoForm.reset();

        for (let campo in cultivoData) {
            cultivoData[campo] = '';
        }
    })
    .catch(error => {
        console.error('Error:', error);
        mostrarError('Hubo un problema al guardar el cultivo.');
    });
});

// Funciones auxiliares
function actualizarDatos(e) {
    const campo = e.target.id;

    const map = {
        'fecha': 'fecha_plantacion',
        'clima': 'clima_ideal',
        'suelo': 'tipo_suelo'
    };

    const targetField = map[campo] || campo;

    cultivoData[targetField] = e.target.value.trim();
}

function mostrarError(mensaje) {
    const error = document.createElement('p');
    error.textContent = mensaje;
    error.classList.add('error');
    cultivoForm.appendChild(error);
    setTimeout(() => error.remove(), 4000);
}

function mostrarAlerta(mensaje) {
    const exito = document.createElement('p');
    exito.textContent = mensaje;
    exito.classList.add('correcto');
    cultivoForm.appendChild(exito);
    setTimeout(() => exito.remove(), 4000);
}
