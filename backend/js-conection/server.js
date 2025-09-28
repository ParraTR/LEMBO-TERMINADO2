import express from 'express';
import cors from 'cors';
import mysql from 'mysql2';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

const app = express();

app.use(express.json());
app.use(cors());

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'SGAL',
});


// Configuración de nodemailer (opcional, si quieres enviar correos)
const transporter = nodemailer.createTransport({
  service: 'Gmail', 
  auth: {
      user: 'jordanvalenciap@gmail.com', 
      pass: 'xhhv kxqt ybqo llqd' 
  }
});

function generateVerificationCode() {
  return crypto.randomBytes(3).toString('hex').toUpperCase(); // Genera un código de 6 caracteres
}

async function sendVerificationEmail(email, code) {
  const mailOptions = {
      from: 'jordanvalenciap@gmail.com',
      to: email,
      subject: 'Código de Verificación',
      text: `Tu código de verificación es: ${code}`
  };

  try {
      await transporter.sendMail(mailOptions);
      console.log('Correo electrónico enviado');
  } catch (error) {
      console.error('Error al enviar el correo:', error);
      throw error; 
  }
}

app.post("/ciclo-cultivo", (req, res) => {
  console.log(req.body);
  const {
    nombre_ciclo,
    descripcion,
    novedades,
    fecha_plantacion,
    fecha_cosecha,
    estado,
  } = req.body;

  if (
    !nombre_ciclo ||
    !descripcion ||
    !fecha_plantacion ||
    !fecha_cosecha ||
    !estado
  ) {
    return res
      .status(400)
      .send("Por favor, complete todos los campos obligatorios.");
  }

  const query = `
        INSERT INTO ciclos_cultivo 
        (nombre_ciclo, descripcion, novedades, fecha_plantacion, fecha_cosecha, estado) 
        VALUES ( ?, ?, ?, ?, ?, ?)
    `;

  db.query(
    query,
    [
      nombre_ciclo,
      descripcion,
      novedades,
      fecha_plantacion,
      fecha_cosecha,
      estado,
    ],
    (err, result) => {
      if (err) {
        console.error("Error al guardar los datos en la base de datos:", err);
        return res.status(500).send("Hubo un problema al guardar los datos.");
      }
      res
        .status(200)
        .json({ message: "Ciclo cultivo guardado correctamente." });
    }
  );
});


app.post("/cultivos", (req, res) => {
  const {
    nombre,
    descripcion,
    fecha_plantacion,
    fecha_cosecha,
    tipo,
    clima_ideal,
    tipo_suelo,
  } = req.body;

  if (!nombre || !descripcion || !fecha_plantacion || !fecha_cosecha || !tipo) {
    return res
      .status(400)
      .send("Por favor, complete todos los campos obligatorios.");
  }

  const query = `
        INSERT INTO cultivos 
        (nombre, descripcion, fecha_plantacion, fecha_cosecha, tipo, clima_ideal, tipo_suelo)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

  db.query(
    query,
    [
      nombre,
      descripcion,
      fecha_plantacion,
      fecha_cosecha,
      tipo,
      clima_ideal,
      tipo_suelo,
    ],
    (err, result) => {
      if (err) {
        console.error("Error al guardar el cultivo:", err);
        return res.status(500).send("Error interno al guardar el cultivo.");
      }
      res.status(200).json({ message: "Cultivo guardado correctamente." });
    }
  );
});


app.get("/insumo",(req, res) => {
  try {
      db.query("SELECT * FROM insumos", (err, results) => {
          if (err) {
              console.error("Error al consultar insumos:", err);
              return res
                  .status(500)
                  .json({ message: "Problema al encontrar los insumos", error: err });
          }
          res.status(200).json({ results });
      });
  } catch (error) {
      console.error("Error en obtenerInsumos:", error);
      res.status(500).json({ error: "Error interno del servidor." });
  }
},)

app.get("/insumo/:id",(req, res) => {
  const insumoId = req.params.id;

  if (!insumoId || isNaN(insumoId)) {
      return res
          .status(400)
          .json({ message: "Por favor, proporciona un ID de insumo válido." });
  }

  db.query("SELECT * FROM insumos WHERE id_insumo = ?", [insumoId], (err, results) => {
      if (err) {
          console.error("Error al consultar el insumo:", err);
          return res
              .status(500)
              .json({ message: "Problema al encontrar el insumo.", error: err });
      }

      if (results.length === 0) {
          return res
              .status(404)
              .json({ message: `No se encontró ningún insumo con el ID: ${insumoId}` });
      }

      res.status(200).json({ insumo: results[0] });
  });
})
app.post("/insumo", (req, res) => {
  const {
    nombre,
    descripcion,
    tipo,
    fecha_adquisicion,
    precio,
    stock_inicial,
    proveedor,
    contacto_proveedor,
    observaciones,
  } = req.body;

  if (
    !nombre ||
    !descripcion ||
    !tipo ||
    !fecha_adquisicion ||
    !precio ||
    !stock_inicial ||
    !proveedor ||
    !contacto_proveedor
  ) {
    return res
      .status(400)
      .json({ error: "Por favor, complete todos los campos obligatorios." });
  }

  const query = `
    INSERT INTO insumos 
        (nombre, descripcion, tipo, fecha_adquisicion, precio, stock_inicial, proveedor, contacto_proveedor, observaciones)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

  db.query(
    query,
    [
      nombre,
      descripcion,
      tipo,
      fecha_adquisicion,
      precio,
      stock_inicial,
      proveedor,
      contacto_proveedor,
      observaciones,
    ],
    (err, result) => {
      if (err) {
        console.error("Error al guardar el insumo:", err);
        return res.status(500).send("Error interno al guardar el insumo.");
      }
      res.status(200).json({ message: "Insumo guardado correctamente." });
    }
  );
});
app.put("/insumo/:id",(req, res) =>{
  const insumoId = req.params.id;
  const datosActualizados = req.body;
  console.log("Datos para actualizar el insumo:", datosActualizados);

  if (!insumoId || isNaN(insumoId)) {
      return res
          .status(400)
          .json({ message: "Por favor, proporciona un ID de insumo válido." });
  }

  if (Object.keys(datosActualizados).length === 0) {
      return res
          .status(400)
          .json({ message: "Por favor, proporciona al menos un dato para actualizar." });
  }

  const camposActualizables = [
      "nombre",
      "descripcion",
      "tipo",
      "fecha_adquisicion",
      "precio",
      "stock_inicial",
      "proveedor",
      "contacto_proveedor",
      "observaciones",
  ];
  const camposParaActualizar = [];
  const valoresParaActualizar = [];

  for (const campo in datosActualizados) {
      if (camposActualizables.includes(campo)) {
          camposParaActualizar.push(`${campo} = ?`);
          valoresParaActualizar.push(datosActualizados[campo]);
      }
  }

  if (camposParaActualizar.length === 0) {
      return res
          .status(400)
          .json({ message: "No se proporcionaron campos válidos para actualizar." });
  }

  const query = `UPDATE insumos SET ${camposParaActualizar.join(", ")} WHERE id_insumo = ?`;
  valoresParaActualizar.push(insumoId);

  db.query(query, valoresParaActualizar, (err, results) => {
      if (err) {
          console.error("Error al actualizar el insumo:", err);
          return res
              .status(500)
              .json({ message: "Problema al actualizar el insumo.", error: err });
      }

      if (results.affectedRows === 0) {
          return res
              .status(404)
              .json({ message: `No se encontró ningún insumo con el ID: ${insumoId}` });
      }

      res
          .status(200)
          .json({ message: `Insumo con ID ${insumoId} actualizado exitosamente.` });
  });
})
app.post("/sensores", (req, res) => {
  console.log("Datos recibidos del sensor:", req.body);

  const {
    nombre,
    estado_conexion, // <-- CAMBIO AQUÍ
    descripcion,
    fecha_instalacion,
    imagen,
    ubicacion,
    tipo,
  } = req.body;

  // Validación de campos
  if (
    !nombre ||
    !estado_conexion ||
    !descripcion ||
    !fecha_instalacion ||
    !imagen ||
    !ubicacion ||
    !tipo
  ) {
    return res
      .status(400)
      .json({ error: "Por favor, complete todos los campos obligatorios." });
  }

  const query = `
    INSERT INTO sensores 
    (nombre, estado_conexion, descripcion, fecha_instalacion, imagen, ubicacion, tipo)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

  db.query(
    query,
    [
      nombre,
      estado_conexion,
      descripcion,
      fecha_instalacion,
      imagen,
      ubicacion,
      tipo,
    ],
    (err, result) => {
      if (err) {
        console.error("Error al guardar el sensor:", err);
        return res
          .status(500)
          .json({ error: "Error interno al guardar el sensor." });
      }

      res.status(200).json({ message: "Sensor guardado correctamente." });
    }
  );
});

app.get("/usuario", (req, res) => {
  db.query("SELECT * FROM usuario", (err, results) => {
    if (err) {
      console.error("Error al consultar usuarios:", err);
      return res
        .status(500)
        .json({ message: "Problema al encontrar los usuarios", error: err });
    }
    res.status(200).json({ results });
  });
});


app.post("/login", (req, res) => {
  const { email, password } = req.body;

  // Validación básica de los campos
  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Por favor, ingresa tanto el email como la contraseña." });
  }

  db.query("SELECT * FROM usuario WHERE email = ?", email, (err, results) => {
    if (err) {
      console.error("Error al consultar usuarios:", err);
      return res
        .status(500)
        .json({ message: "Problema al encontrar los usuarios", error: err.message });
    }

    if (results.length === 0) {
      return res
        .status(401)
        .json({ message: "Credenciales inválidas. El email no existe." });
    }
    const user = results[0];
    user.password = user['contraseña'];
    console.log(user[0]);
    if (user.password !== password) {
      return res
        .status(401)
        .json({ message: "Credenciales inválidas. La contraseña es incorrecta." });
    }

    res.status(200).json({ message: "Inicio de sesión exitoso.", user: { id: user.id, email: user.email } });
  });
});

app.get("/sensores", (req, res) => {
  db.query("SELECT * FROM sensores", (err, results) => {
    if (err) {
      console.error("Error al consultar sensores:", err);
      return res
        .status(500)
        .json({ message: "Problema al encontrar los sensores", error: err });
    }
    res.status(200).json({ results });
  });
});

app.get("/usuario/:id", (req, res) => {
  const usuarioId = req.params.id; // Obtenemos el 'id' de los parámetros de la URL

  if (!usuarioId || isNaN(usuarioId)) {
    return res
      .status(400)
      .json({ message: "Por favor, proporciona un ID de usuario válido." });
  }

  db.query(
    "SELECT * FROM usuario WHERE id_usuario = ?",
    [usuarioId],
    (err, results) => {
      if (err) {
        console.error("Error al consultar el usuario:", err);
        return res
          .status(500)
          .json({ message: "Problema al encontrar el usuario.", error: err });
      }

      if (results.length === 0) {
        return res
          .status(404)
          .json({
            message: `No se encontró ningún usuario con el ID: ${usuarioId}`,
          });
      }

      res.status(200).json({ usuario: results[0] }); // Respondemos con el usuario encontrado (el primero del array)
    }
  );
});

app.get("/sensores/:id", (req, res) => {
  const sensorId = req.params.id;
  
  // Validamos que el ID sea un número
  if (!sensorId || isNaN(sensorId)) {
    return res
      .status(400)
      .json({ message: "Por favor, proporciona un ID de sensor válido." });
  }

  // Consulta SQL para obtener el sensor por ID
  const query = "SELECT * FROM sensores WHERE id_sensor = ?";
  
  db.query(query, [sensorId], (err, results) => {
    if (err) {
      console.error("Error al obtener el sensor:", err);
      return res
        .status(500)
        .json({ message: "Problema al obtener el sensor.", error: err });
    }

    // Verificar si se encontró el sensor
    if (results.length === 0) {
      return res
        .status(404)
        .json({
          message: `No se encontró ningún sensor con el ID: ${sensorId}`,
        });
    }

    // Formatear la fecha de instalación para una mejor presentación
    const sensor = results[0];
    if (sensor.fecha_instalacion) {
      const fecha = new Date(sensor.fecha_instalacion);
      sensor.fecha_instalacion_formateada = fecha.toLocaleDateString('es-ES');
    }

    res.status(200).json({
      message: "Sensor obtenido exitosamente",
      sensor: sensor
    });
  });
});
app.put("/usuario/:id", (req, res) => {
  const usuarioId = req.params.id;
  const datosActualizados = req.body; // Datos a actualizar enviados en el cuerpo de la petición
  console.log(datosActualizados)
  // Validamos que el ID sea un número
  if (!usuarioId || isNaN(usuarioId)) {
    return res
      .status(400)
      .json({ message: "Por favor, proporciona un ID de usuario válido." });
  }

  // Verificamos si se están enviando datos para actualizar
  if (Object.keys(datosActualizados).length === 0) {
    return res
      .status(400)
      .json({
        message: "Por favor, proporciona al menos un dato para actualizar.",
      });
  }

  // Creamos la consulta SQL dinámicamente para actualizar solo los campos proporcionados
  const camposActualizables = [
    "rol",
    "tipo_documento",
    "numero_documento",
    "nombre",
    "email",
    "confirmacion_correo",
    "contraseña",
    "numero_telefonico",
    "estado",
  ];
  const camposParaActualizar = [];
  const valoresParaActualizar = [];

  for (const campo in datosActualizados) {
    if (camposActualizables.includes(campo)) {
      camposParaActualizar.push(`${campo} = ?`);
      valoresParaActualizar.push(datosActualizados[campo]);
    }
  }

  if (camposParaActualizar.length === 0) {
    return res
      .status(400)
      .json({
        message: "No se proporcionaron campos válidos para actualizar.",
      });
  }

  const query = `UPDATE usuario SET ${camposParaActualizar.join(
    ", "
  )} WHERE id_usuario = ?`;
  valoresParaActualizar.push(usuarioId);

  db.query(query, valoresParaActualizar, (err, results) => {
    if (err) {
      console.error("Error al actualizar el usuario:", err);
      return res
        .status(500)
        .json({ message: "Problema al actualizar el usuario.", error: err });
    }

    if (results.affectedRows === 0) {
      return res
        .status(404)
        .json({
          message: `No se encontró ningún usuario con el ID: ${usuarioId}`,
        });
    }

    res
      .status(200)
      .json({
        message: `Usuario con ID ${usuarioId} actualizado exitosamente.`,
      });
  });
});

app.put("/sensores/:id", (req, res) => {
  const sensorId = req.params.id;
  const datosActualizados = req.body; 
  console.log(datosActualizados);
  
  // Validamos que el ID sea un número
  if (!sensorId || isNaN(sensorId)) {
    return res
      .status(400)
      .json({ message: "Por favor, proporciona un ID de sensor válido." });
  }

  // Verificamos si se están enviando datos para actualizar
  if (Object.keys(datosActualizados).length === 0) {
    return res
      .status(400)
      .json({
        message: "Por favor, proporciona al menos un dato para actualizar.",
      });
  }

  // Creamos la consulta SQL dinámicamente para actualizar solo los campos proporcionados
  const camposActualizables = [
    "nombre",
    "id_sensor",
    "estado_conexion",
    "descripcion",
    "fecha_instalacion",
    "imagen",
    "ubicacion",
    "tipo"
  ];
  
  const camposParaActualizar = [];
  const valoresParaActualizar = [];

  for (const campo in datosActualizados) {
    if (camposActualizables.includes(campo)) {
      camposParaActualizar.push(`${campo} = ?`);
      valoresParaActualizar.push(datosActualizados[campo]);
    }
  }

  if (camposParaActualizar.length === 0) {
    return res
      .status(400)
      .json({
        message: "No se proporcionaron campos válidos para actualizar.",
      });
  }

  const query = `UPDATE sensores SET ${camposParaActualizar.join(
    ", "
  )} WHERE id_sensor = ?`;
  valoresParaActualizar.push(sensorId);

  db.query(query, valoresParaActualizar, (err, results) => {
    if (err) {
      console.error("Error al actualizar el sensor:", err);
      return res
        .status(500)
        .json({ message: "Problema al actualizar el sensor.", error: err });
    }

    if (results.affectedRows === 0) {
      return res
        .status(404)
        .json({
          message: `No se encontró ningún sensor con el ID: ${sensorId}`,
        });
    }

    res
      .status(200)
      .json({
        message: `Sensor con ID ${sensorId} actualizado exitosamente.`,
        sensorId: sensorId
      });
  });
});


app.post("/usuario", (req, res) => {
  try {
    console.log(req.body);
    const {
      rol,
      tipo_documento,
      numero_documento,
      nombre,
      email,
      contraseña,
      numero_telefonico,
      estado,
    } = req.body;

    if (
      !rol ||
      !tipo_documento ||
      !nombre ||
      !email ||
      !contraseña ||
      !estado
    ) {
      return res
        .status(400)
        .json({
          error: "Todos los campos obligatorios deben ser proporcionados.",
        });
    }

    // Insertar el nuevo usuario en la base de datos
    const result = db.query(
      "INSERT INTO usuario (rol, tipo_documento, numero_documento, nombre, email, contraseña, numero_telefonico, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [
        rol,
        tipo_documento,
        numero_documento,
        nombre,
        email,
        contraseña,
        numero_telefonico,
        estado,
      ]
    );

    const nuevoUsuarioId = result.insertId;

    // Opcional: Puedes consultar el usuario recién creado para devolver más información
    const nuevoUsuario = db.query(
      "SELECT id_usuario, rol, tipo_documento, numero_documento, nombre, email, numero_telefonico, estado FROM usuario WHERE id_usuario = ?",
      [nuevoUsuarioId]
    );

    res
      .status(201)
      .json({
        message: "Usuario creado exitosamente",
        usuario: nuevoUsuario[0],
      });
  } catch (error) {
    console.error("Error al crear usuario:", error);
    res.status(500).json({ error: "Error al crear el usuario." });
  }
});
// Obtener todos los cultivos
app.get('/cultivos', async (req, res) => {
  try {
      db.query("SELECT * FROM cultivos", (err, results) => {
          if (err) {
              console.error("Error al consultar cultivos:", err);
              return res
                  .status(500)
                  .json({ message: "Problema al encontrar los cultivos", error: err });
          }
          res.status(200).json({ results });
      });
  } catch (error) {
      console.error("Error al obtener los cultivos:", error);
      res.status(500).json({ error: "Error interno del servidor." });
  }
});

// Obtener un cultivo por su ID
app.get('/cultivos/:id', async (req, res) => {
  const cultivoId = req.params.id;

  if (!cultivoId || isNaN(cultivoId)) {
      return res
          .status(400)
          .json({ message: "Por favor, proporciona un ID de cultivo válido." });
  }

  db.query("SELECT * FROM cultivos WHERE id_cultivo = ?", [cultivoId], (err, results) => {
      if (err) {
          console.error("Error al consultar el cultivo:", err);
          return res
              .status(500)
              .json({ message: "Problema al encontrar el cultivo.", error: err });
      }

      if (results.length === 0) {
          return res
              .status(404)
              .json({ message: `No se encontró ningún cultivo con el ID: ${cultivoId}` });
      }

      res.status(200).json({ cultivo: results[0] });
  });
});

// Actualizar un cultivo existente
app.put('/cultivos/:id', async (req, res) => {
  const cultivoId = req.params.id;
  const datosActualizados = req.body;

  if (!cultivoId || isNaN(cultivoId)) {
      return res
          .status(400)
          .json({ message: "Por favor, proporciona un ID de cultivo válido." });
  }

  if (Object.keys(datosActualizados).length === 0) {
      return res
          .status(400)
          .json({ message: "Por favor, proporciona al menos un dato para actualizar." });
  }

  const camposActualizables = ["nombre", "descripcion", "fecha_plantacion", "fecha_cosecha", "tipo", "clima_ideal", "tipo_suelo"];
  const camposParaActualizar = [];
  const valoresParaActualizar = [];

  for (const campo in datosActualizados) {
      if (camposActualizables.includes(campo)) {
          camposParaActualizar.push(`${campo} = ?`);
          valoresParaActualizar.push(datosActualizados[campo]);
      }
  }

  if (camposParaActualizar.length === 0) {
      return res
          .status(400)
          .json({ message: "No se proporcionaron campos válidos para actualizar." });
  }

  const query = `UPDATE cultivos SET ${camposParaActualizar.join(", ")} WHERE id_cultivo = ?`;
  valoresParaActualizar.push(cultivoId);

  db.query(query, valoresParaActualizar, (err, results) => {
      if (err) {
          console.error("Error al actualizar el cultivo:", err);
          return res
              .status(500)
              .json({ message: "Problema al actualizar el cultivo.", error: err });
      }

      if (results.affectedRows === 0) {
          return res
              .status(404)
              .json({ message: `No se encontró ningún cultivo con el ID: ${cultivoId}` });
      }

      res.status(200).json({ message: `Cultivo con ID ${cultivoId} actualizado exitosamente.` });
  });
});

// Eliminar un cultivo por su ID
app.delete('/cultivos/:id', async (req, res) => {
  const cultivoId = req.params.id;

  if (!cultivoId || isNaN(cultivoId)) {
      return res
          .status(400)
          .json({ message: "Por favor, proporciona un ID de cultivo válido." });
  }

  db.query("DELETE FROM cultivos WHERE id_cultivo = ?", [cultivoId], (err, results) => {
      if (err) {
          console.error("Error al eliminar el cultivo:", err);
          return res
              .status(500)
              .json({ message: "Problema al eliminar el cultivo.", error: err });
      }

      if (results.affectedRows === 0) {
          return res
              .status(404)
              .json({ message: `No se encontró ningún cultivo con el ID: ${cultivoId}` });
      }

      res.status(200).json({ message: `Cultivo con ID ${cultivoId} eliminado exitosamente.` });
  });
});


app.post('/ciclo-cultivo', (req, res) => {
  try {
      const { id_ciclo, nombre_ciclo, descripcion, novedades, fecha_plantacion, fecha_cosecha, estado } = req.body;

      if (!id_ciclo || !nombre_ciclo || !descripcion || !fecha_plantacion || !fecha_cosecha || !estado) {
          return res
              .status(400)
              .json({ error: "Por favor, complete todos los campos obligatorios." });
      }

      const query = `
          INSERT INTO ciclos_cultivo
          (id_ciclo, nombre_ciclo, descripcion, novedades, fecha_plantacion, fecha_cosecha, estado)
          VALUES (?, ?, ?, ?, ?, ?, ?)
      `;

      db.query(
          query,
          [id_ciclo, nombre_ciclo, descripcion, novedades, fecha_plantacion, fecha_cosecha, estado],
          (err, result) => {
              if (err) {
                  console.error("Error al guardar el ciclo de cultivo:", err);
                  return res.status(500).send("Error interno al guardar el ciclo de cultivo.");
              }
              res.status(200).json({ message: "Ciclo de cultivo guardado correctamente." });
          }
      );
  } catch (error) {
      console.error("Error en la creación del ciclo de cultivo:", error);
      res.status(500).json({ error: "Error interno del servidor." });
  }
});

// Obtener todos los ciclos de cultivo
app.get('/ciclo-cultivo', (req, res) => {
  try {
      db.query("SELECT * FROM ciclos_cultivo", (err, results) => {
          if (err) {
              console.error("Error al consultar ciclos de cultivo:", err);
              return res
                  .status(500)
                  .json({ message: "Problema al encontrar los ciclos de cultivo", error: err });
          }
          res.status(200).json({ results });
      });
  } catch (error) {
      console.error("Error al obtener los ciclos de cultivo:", error);
      res.status(500).json({ error: "Error interno del servidor." });
  }
});

// Obtener un ciclo de cultivo por su ID
app.get('/ciclo-cultivo/:id', (req, res) => {
  const cicloId = req.params.id;

  db.query("SELECT * FROM ciclos_cultivo WHERE id_ciclo = ?", [cicloId], (err, results) => {
      if (err) {
          console.error("Error al consultar el ciclo de cultivo:", err);
          return res
              .status(500)
              .json({ message: "Problema al encontrar el ciclo de cultivo.", error: err });
      }

      if (results.length === 0) {
          return res
              .status(404)
              .json({ message: `No se encontró ningún ciclo de cultivo con el ID: ${cicloId}` });
      }

      res.status(200).json({ ciclo_cultivo: results[0] });
  });
});

// Actualizar un ciclo de cultivo existente
app.put('/ciclo-cultivo/:id', (req, res) => {
  const cicloId = req.params.id;
  const datosActualizados = req.body;

  if (Object.keys(datosActualizados).length === 0) {
      return res
          .status(400)
          .json({ message: "Por favor, proporciona al menos un dato para actualizar." });
  }

  const camposActualizables = ["nombre_ciclo", "descripcion", "novedades", "fecha_plantacion", "fecha_cosecha", "estado"];
  const camposParaActualizar = [];
  const valoresParaActualizar = [];

  for (const campo in datosActualizados) {
      if (camposActualizables.includes(campo)) {
          camposParaActualizar.push(`${campo} = ?`);
          valoresParaActualizar.push(datosActualizados[campo]);
      }
  }

  if (camposParaActualizar.length === 0) {
      return res
          .status(400)
          .json({ message: "No se proporcionaron campos válidos para actualizar." });
  }

  const query = `UPDATE ciclos_cultivo SET ${camposParaActualizar.join(", ")} WHERE id_ciclo = ?`;
  valoresParaActualizar.push(cicloId);

  db.query(query, valoresParaActualizar, (err, results) => {
      if (err) {
          console.error("Error al actualizar el ciclo de cultivo:", err);
          return res
              .status(500)
              .json({ message: "Problema al actualizar el ciclo de cultivo.", error: err });
      }

      if (results.affectedRows === 0) {
          return res
              .status(404)
              .json({ message: `No se encontró ningún ciclo de cultivo con el ID: ${cicloId}` });
      }

      res.status(200).json({ message: `Ciclo de cultivo con ID ${cicloId} actualizado exitosamente.` });
  });
});

// Eliminar un ciclo de cultivo por su ID
app.delete('/ciclo-cultivo/:id', (req, res) => {
  const cicloId = req.params.id;

  db.query("DELETE FROM ciclos_cultivo WHERE id_ciclo = ?", [cicloId], (err, results) => {
      if (err) {
          console.error("Error al eliminar el ciclo de cultivo:", err);
          return res
              .status(500)
              .json({ message: "Problema al eliminar el ciclo de cultivo.", error: err });
      }

      if (results.affectedRows === 0) {
          return res
              .status(404)
              .json({ message: `No se encontró ningún ciclo de cultivo con el ID: ${cicloId}` });
      }

      res.status(200).json({ message: `Ciclo de cultivo con ID ${cicloId} eliminado exitosamente.` });
  });
});

// Obtener todas las producciones
app.get('/producciones', (req, res) => {
  db.query(
    'SELECT * FROM producciones',
    (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Error al obtener producciones' });
      }
      res.json(results);
    }
  );
});

// Obtener una producción por ID
app.get('/producciones/:id', async (req, res) => {
  const { id } = req.params;

  const produccionQuery = `
    SELECT 
      p.nombre, 
      p.responsable_general, 
      p.id_responsable,
      p.fecha_inicio,
      p.fecha_fin,
      p.meta,
      p.inversion,
      c.id_ciclo,
      p.cultivo_id AS id_cultivo
    FROM producciones p
    JOIN ciclos_cultivo c ON p.id_ciclo = c.id_ciclo
    WHERE p.id_produccion = ?
  `;

  const sensoresQuery = `
    SELECT s.id_sensor, s.nombre
    FROM produccion_sensor ps
    JOIN sensores s ON ps.id_sensor = s.id_sensor
    WHERE ps.id_produccion = ?
  `;

  const insumosQuery = `
    SELECT i.id_insumo, i.nombre
    FROM produccion_insumo pi
    JOIN insumos i ON pi.id_insumo = i.id_insumo
    WHERE pi.id_produccion = ?
  `;

  try {
    db.query(produccionQuery, [id], (err, produccionResults) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Error al obtener la producción' });
      }

      if (produccionResults.length === 0) {
        return res.status(404).json({ error: 'Producción no encontrada' });
      }

      const produccion = produccionResults[0];

      db.query(sensoresQuery, [id], (err, sensoresResults) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ error: 'Error al obtener sensores' });
        }

        db.query(insumosQuery, [id], (err, insumosResults) => {
          if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al obtener insumos' });
          }

          res.json({
            nombre: produccion.nombre,
            responsable_general: produccion.responsable_general,
            id_responsable: produccion.id_responsable,
            fecha_inicio: produccion.fecha_inicio,
            fecha_fin: produccion.fecha_fin,
            meta: produccion.meta,
            inversion: produccion.inversion,
            id_ciclo: `CICLO-${String(produccion.id_ciclo).padStart(3, '0')}`,
            id_cultivo: produccion.id_cultivo,
            sensores: sensoresResults,
            insumos: insumosResults
          });
        });
      });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error inesperado' });
  }
});
app.post('/producciones', (req, res) => {
  const {
    nombre,
    cultivo_id,
    fecha_inicio,
    meta,
    responsable_general,
    id_responsable,
    id_ciclo,
    fecha_fin,
    inversion,
    insumos,
    sensores
  } = req.body;

  const produccionData = [
    nombre, cultivo_id, fecha_inicio, meta, responsable_general,
    id_responsable, id_ciclo, fecha_fin, inversion
  ];

  const insertProduccionQuery = `
    INSERT INTO producciones 
    (nombre, cultivo_id, fecha_inicio, meta, responsable_general, id_responsable, id_ciclo, fecha_fin, inversion)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  // Verificar stock de insumos
  if (Array.isArray(insumos) && insumos.length > 0) {
    const checkStockQuery = `
      SELECT id_insumo, nombre, stock_inicial 
      FROM insumos 
      WHERE id_insumo IN (?)
    `;

    db.query(checkStockQuery, [insumos], (err, results) => {
      if (err) return res.status(500).json({ error: 'Error al verificar stock', details: err });

      const outOfStock = results.filter(insumo => insumo.stock_inicial < 1);

      if (outOfStock.length > 0) {
        return res.status(400).json({
          error: 'Stock insuficiente para algunos insumos',
          insumos: outOfStock.map(i => ({ id: i.id_insumo, nombre: i.nombre }))
        });
      }

      // Si hay stock suficiente, insertar producción
      db.query(insertProduccionQuery, produccionData, (err, result) => {
        if (err) return res.status(500).json({ error: 'Error creando la producción', details: err });

        const id_produccion = result.insertId;

        // Insertar insumos
        const insumoValues = insumos.map(id => [id_produccion, id]);
        db.query('INSERT INTO produccion_insumo (id_produccion, id_insumo) VALUES ?', [insumoValues], (err) => {
          if (err) console.error('Error insertando insumos:', err);
        });

        // Disminuir el stock
        insumos.forEach(id => {
          db.query('UPDATE insumos SET stock_inicial = stock_inicial - 1 WHERE id_insumo = ?', [id], (err) => {
            if (err) console.error('Error disminuyendo stock del insumo', id, err);
          });
        });

        // Insertar sensores
        if (Array.isArray(sensores) && sensores.length > 0) {
          const sensorValues = sensores.map(id => [id_produccion, id]);
          db.query('INSERT INTO produccion_sensor (id_produccion, id_sensor) VALUES ?', [sensorValues], (err) => {
            if (err) console.error('Error insertando sensores:', err);
          });
        }

        res.status(201).json({ message: 'Producción creada con éxito', id_produccion });
      });
    });
  } else {
    // Si no hay insumos, continuar sin verificar stock
    db.query(insertProduccionQuery, produccionData, (err, result) => {
      if (err) return res.status(500).json({ error: 'Error creando la producción', details: err });

      const id_produccion = result.insertId;

      // Insertar sensores
      if (Array.isArray(sensores) && sensores.length > 0) {
        const sensorValues = sensores.map(id => [id_produccion, id]);
        db.query('INSERT INTO produccion_sensor (id_produccion, id_sensor) VALUES ?', [sensorValues], (err) => {
          if (err) console.error('Error insertando sensores:', err);
        });
      }

      res.status(201).json({ message: 'Producción creada con éxito', id_produccion });
    });
  }
});
app.put('/producciones/:id', (req, res) => {
  const { id } = req.params;
  const {
    nombre, cultivo_id, fecha_inicio, meta, responsable_general,
    id_responsable, id_ciclo, fecha_fin, inversion
  } = req.body;

  const updateQuery = `
    UPDATE producciones SET 
    nombre = ?, cultivo_id = ?, fecha_inicio = ?, meta = ?, 
    responsable_general = ?, id_responsable = ?, id_ciclo = ?, fecha_fin = ?, inversion = ?
    WHERE id_produccion = ?
  `;

  db.query(updateQuery, [
    nombre, cultivo_id, fecha_inicio, meta,
    responsable_general, id_responsable, id_ciclo, fecha_fin, inversion, id
  ], (err) => {
    if (err) return res.status(500).json({ error: 'Error actualizando la producción' });
    res.json({ message: 'Producción actualizada' });
  });
});


// Eliminar una producción
app.delete('/producciones/:id', (req, res) => {
  const { id } = req.params;

  // Primero eliminar sensores e insumos relacionados
  db.query('DELETE FROM produccion_insumo WHERE id_produccion = ?', [id], (err) => {
    if (err) console.error('Error eliminando insumos relacionados:', err);
  });

  db.query('DELETE FROM produccion_sensor WHERE id_produccion = ?', [id], (err) => {
    if (err) console.error('Error eliminando sensores relacionados:', err);
  });

  db.query('DELETE FROM producciones WHERE id_produccion = ?', [id], (err) => {
    if (err) return res.status(500).json({ error: 'Error al eliminar la producción' });
    res.json({ message: 'Producción eliminada correctamente' });
  });
});


// Ruta para enviar el código de verificación
app.post('/send-verification-code', async (req, res) => {
  const { email } = req.body;

  // Validación básica del correo electrónico
  if (!email) {
      return res.status(400).json({ error: 'El correo electrónico es requerido' });
  }

  // Generar código de verificación
  const verificationCode = generateVerificationCode();

  // Guardar el código en la base de datos
  try {
      const query = `
          INSERT INTO verification_codes (email, code, created_at) 
          VALUES (?, ?, NOW()) 
          ON DUPLICATE KEY UPDATE 
          code = ?, 
          created_at = NOW()
      `;
      db.query(query, [email, verificationCode, verificationCode]);

      await sendVerificationEmail(email, verificationCode);

      res.json({ message: 'Código de verificación enviado' });
  } catch (error) {
      console.error('Error al guardar el código:', error);
      res.status(500).json({ error: 'Error al procesar la solicitud', details: error.message });
  }
});

// Ruta para verificar el código
app.post('/verify-code', (req, res) => {
  const { email, code } = req.body;

  // Validación básica
  if (!email || !code) {
      return res.status(400).json({ error: 'Correo electrónico y código son requeridos' });
  }

  try {
      // Verificar el código en la base de datos
      const query = 'SELECT * FROM verification_codes WHERE email = ? AND code = ? AND created_at > DATE_SUB(NOW(), INTERVAL 10 MINUTE)';
      const results = db.query(query, [email, code]);

      if (results.length === 0) {
          return res.status(401).json({ error: 'Código de verificación inválido o expirado' });
      }

      // Si el código es correcto, marcar el correo como verificado y eliminar el código
      const updateQuery = 'UPDATE usuarios SET confirmacion_correo = 1 WHERE email = ?';
      db.query(updateQuery, [email]);

      const deleteQuery = 'DELETE FROM verification_codes WHERE email = ?';
      db.query(deleteQuery, [email]);

      res.json({ message: 'Correo electrónico verificado' });
  } catch (error) {
      console.error('Error al verificar el código:', error);
      res.status(500).json({ error: 'Error al procesar la solicitud', details: error.message });
  }
});

app.listen(5500, () => {
  console.log(`Servidor corriendo en http://localhost:5500`);
});
