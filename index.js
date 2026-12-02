const express = require('express');
const path = require('path');
const app = express();

// Middleware para recibir json 
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ID 
let siguienteId = 3;

// Arreglo de peliculas
let peliculas = [
  {
    id: 1,
    nombre: 'Interestelar',
    director: 'Cristopher Nolan',
    duracion: 169,
    imagen: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFphdIVNuV8HiAkbz9GWMB_5_ON6ADr9A7cooBlSqxrctws09ZtebWFchc6MRFyPwZDIjtypxYR8oKT9CkC2UErspehZnSCf__uwlu0g&s=10',
    año: 2014,
    calificacion: 8.7
  },
  {
    id: 2,
    nombre: 'Inception',
    director: 'Cristopher Nolan',
    duracion: 148,
    imagen: 'https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_FMjpg_UX1000_.jpg',
    año: 2010,
    calificacion: 8.8

  }
];

// READ ruta base
// app.get('/',(req,res)=>{
//   res.status(200).json({
//     mensaje: 'Bienvenido a API Peliculas'
//   });
// });	

// READ obtener todas las peliculas
app.get('/peliculas',(req,res)=>{
  res.status(200).json({
    mensaje: 'Lista de peliculas',
    datos: peliculas
  });
});

// READ Obtener una pelicula por id'
app.get('/peliculas/:id',(req,res)=>{
  const id = parseInt(req.params.id);
  const pelicula = peliculas.find(p=>p.id === id);

  if(!pelicula){
    return res.status(404).json({
      mensaje: 'No se encontro la pelicula'
    });
  }
  res.status(200).json({pelicula});
});

//Create Agregar una pelicula
app.post('/peliculas',(req,res)=>{
  const nuevaPelicula = {
    id: siguienteId ++,
    nombre: req.body.nombre,
    director: req.body.director,
    duracion: req.body.duracion,
    imagen: req.body.imagen,
    año: req.body.año,
    calificacion: req.body.calificacion
  }
  peliculas.push(nuevaPelicula);

  res.status(201).json({
    mensaje: 'Pelicula agregada correctamente',
    datos: nuevaPelicula
  });
});

// UPDATE Modificar una pelicula
app.put('/peliculas/:id',(req,res)=>{
  const id = parseInt(req.params.id);
  const pelicula = peliculas.find(p=>p.id === id);

  if(!pelicula){
    return res.status(404).json({
      mensaje: 'No se encontro la pelicula'
    });
  }
    pelicula.nombre = req.body.nombre,
    pelicula.director = req.body.director,
    pelicula.duracion = req.body.duracion,
    pelicula.imagen = req.body.imagen,
    pelicula.año = req.body.año,
    pelicula.calificacion = req.body.calificacion

  res.status(200).json({
    mensaje: 'Pelicula actualizada',
    datos: pelicula
  });
});

// DELETE eliminar una pelicula 
app.delete('/peliculas/:id',(req,res)=>{
  const id = parseInt(req.params.id);
  const indice = peliculas.findIndex(p=>p.id===id);

  if (indice === -1){
    return res.status(404).json({
      mensaje: 'No se encontro la pelicula'
    });
  }
  
  peliculas.splice(indice,1);

  res.status(200).json({
    mensaje: 'Pelicula eliminada correctamente'
  });
});

// Iniciar servidor
if (require.main === module) {
  app.listen(3000, () => {
    console.log('servidor activo en http://localhost:3000');
  });
}

module.exports = app;
