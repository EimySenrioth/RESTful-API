// server.js - API REST sencilla para gestión de usuarios
const express = require('express');
const app = express();
const PORT = 3000;

// Middleware para parsear JSON
app.use(express.json());

// Base de datos simulada en memoria
let usuarios = [
  { id: 1, nombre: 'Ana', email: 'ana@email.com', edad: 25 },
  { id: 2, nombre: 'Carlos', email: 'carlos@email.com', edad: 30 },
  { id: 3, nombre: 'María', email: 'maria@email.com', edad: 28 }
];

let nextId = 4;

// RUTAS DE LA API

// GET /usuarios - Obtener todos los usuarios
app.get('/usuarios', (req, res) => {
  res.json({
    success: true,
    data: usuarios,
    message: 'Usuarios obtenidos correctamente'
  });
});

// GET /usuarios/:id - Obtener un usuario específico
//(req, res) => { ... } → 
// Es una función callback que se ejecuta cuando se recibe una petición a esa ruta.
//req = objeto con la información de la solicitud del cliente.
//res = objeto para enviar la respuesta al cliente.
//route parameters, .params
//u => u.id === id → Es una función flecha que compara el id de 
// cada usuario (u.id) con el id obtenido de la URL.
app.get('/usuarios/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const usuario = usuarios.find(u => u.id === id);
  
  if (!usuario) {
    return res.status(404).json({
      success: false,
      message: 'Usuario no encontrado'
    });
  }
  
  res.json({
    success: true,
    data: usuario,
    message: 'Usuario encontrado'
  });
});

// POST /usuarios - Crear un nuevo usuario
//request body, los datos que el cliente envía en el cuerpo de la solicitud
app.post('/usuarios', (req, res) => {
  const { nombre, email, edad } = req.body;
  
  // Validaciones básicas
  if (!nombre || !email || !edad) {
    return res.status(400).json({
      success: false,
      message: 'Faltan campos requeridos: nombre, email, edad'
    });
  }
  
  // Verificar si el email ya existe
  const emailExiste = usuarios.find(u => u.email === email);
  if (emailExiste) {
    return res.status(400).json({
      success: false,
      message: 'El email ya está registrado'
    });
  }
  
  // Crear nuevo usuario
  const nuevoUsuario = {
    id: nextId++,
    nombre,
    email,
    edad
  };
  
  usuarios.push(nuevoUsuario);
  
  res.status(201).json({
    success: true,
    data: nuevoUsuario,
    message: 'Usuario creado exitosamente'
  });
});

// PUT /usuarios/:id - Actualizar un usuario completamente
app.put('/usuarios/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { nombre, email, edad } = req.body;
  
  const usuarioIndex = usuarios.findIndex(u => u.id === id);
  
  if (usuarioIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Usuario no encontrado'
    });
  }
  
  // Validaciones
  if (!nombre || !email || !edad) {
    return res.status(400).json({
      success: false,
      message: 'Faltan campos requeridos: nombre, email, edad'
    });
  }
  
  // Verificar email único (excepto el usuario actual)
//u => u.email === email && u.id !== id
//u representa cada usuario del array mientras .find() recorre usuarios
//u.email === email → busca usuarios cuyo email sea igual al que estás verificando.
//u.id !== id → excluye al usuario con el mismo id 
// (útil cuando actualizas un usuario y no quieres comparar su propio email)
  const emailExiste = usuarios.find(u => u.email === email && u.id !== id);
  if (emailExiste) {
    return res.status(400).json({
      success: false,
      message: 'El email ya está registrado'
    });
  }
  
  // Actualizar usuario
  usuarios[usuarioIndex] = { id, nombre, email, edad };
  
  res.json({
    success: true,
    data: usuarios[usuarioIndex],
    message: 'Usuario actualizado exitosamente'
  });
});

// PATCH /usuarios/:id - Actualizar parcialmente un usuario
//Busca el índice del usuario en el array usuarios cuyo id coincida con el que viene en la ruta
app.patch('/usuarios/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const actualizaciones = req.body;
  
  const usuarioIndex = usuarios.findIndex(u => u.id === id);
  
  if (usuarioIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Usuario no encontrado'
    });
  }
  
  // Verificar email único si se está actualizando
  //u => u.email === actualizaciones.email && u.id !== id
//u → representa cada usuario dentro del array usuarios.
//u.email === actualizaciones.email → busca usuarios cuyo email 
// coincida con el que se quiere actualizar.
  if (actualizaciones.email) {
    const emailExiste = usuarios.find(u => u.email === actualizaciones.email && u.id !== id);
    if (emailExiste) {
      return res.status(400).json({
        success: false,
        message: 'El email ya está registrado'
      });
    }
  }
  
  // Aplicar actualizaciones
  //usuarios[usuarioIndex] → es el usuario que encontramos anteriormente por su id.
//{ ...usuarios[usuarioIndex], ...actualizaciones } → usa spread operator para:
//Tomar todas las propiedades actuales del usuario.
//Sobrescribir solo los campos que vienen en actualizaciones
//res.json({ ... })
//Envía una respuesta JSON al cliente
  usuarios[usuarioIndex] = { ...usuarios[usuarioIndex], ...actualizaciones };
  
  res.json({
    success: true,
    data: usuarios[usuarioIndex],
    message: 'Usuario actualizado exitosamente'
  });
});

// DELETE /usuarios/:id - Eliminar un usuario
//splice(index, 1) elimina 1 elemento en la posición index del array.
//Devuelve un array con los elementos eliminados, por eso usamos [0] para obtener 
// el usuario directamente.
app.delete('/usuarios/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const usuarioIndex = usuarios.findIndex(u => u.id === id);
  
  if (usuarioIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Usuario no encontrado'
    });
  }
  
  const usuarioEliminado = usuarios.splice(usuarioIndex, 1)[0];
  
  res.json({
    success: true,
    data: usuarioEliminado,
    message: 'Usuario eliminado exitosamente'
  });
});

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({
    message: '¡API REST funcionando correctamente!',
    endpoints: [
      'GET /usuarios - Obtener todos los usuarios',
      'GET /usuarios/:id - Obtener usuario específico',
      'POST /usuarios - Crear nuevo usuario',
      'PUT /usuarios/:id - Actualizar usuario completo',
      'PATCH /usuarios/:id - Actualizar usuario parcial',
      'DELETE /usuarios/:id - Eliminar usuario'
    ]
  });
});

// Middleware para manejar rutas no encontradas
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada'
  });
});


app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log('📚 Endpoints disponibles:');
  console.log('   GET    /usuarios');
  console.log('   GET    /usuarios/:id');
  console.log('   POST   /usuarios');
  console.log('   PUT    /usuarios/:id');
  console.log('   PATCH  /usuarios/:id');
  console.log('   DELETE /usuarios/:id');
});