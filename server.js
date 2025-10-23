const express = require('express');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

// Middleware para parsear JSON y formularios URL-encoded
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos desde /public
app.use(express.static(path.join(__dirname, 'public')));

/**
 * Ruta para obtener todos los registros (JSON)
 * GET /api/entries
 */
app.get('/api/entries', async (req, res) => {
  try {
    const content = await fs.readFile(DATA_FILE, 'utf8');
    const data = JSON.parse(content || '[]');
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo leer data.json' });
  }
});

/**
 * Ruta para agregar un nuevo registro
 * POST /api/entries
 * Body: { nombre, correo, mensaje }  (ejemplo)
 */
app.post('/api/entries', async (req, res) => {
  try {
    const { nombre, correo, mensaje } = req.body;

    // Validación básica
    if (!nombre || !correo) {
      return res.status(400).json({ error: 'nombre y correo son obligatorios' });
    }

    // Construir el nuevo objeto (agrega fecha e id simple)
    const nuevo = {
      id: Date.now(),
      nombre: String(nombre),
      correo: String(correo),
      mensaje: mensaje ? String(mensaje) : '',
      creadoEn: new Date().toISOString()
    };

    // Leer archivo, parsear, añadir y escribir
    const content = await fs.readFile(DATA_FILE, 'utf8');
    const data = JSON.parse(content || '[]');
    data.push(nuevo);
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');

    res.status(201).json(nuevo);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo guardar el registro' });
  }
});

/**
 * Ruta para eliminar un registro por id
 * DELETE /api/entries/:id
 */
app.delete('/api/entries/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const content = await fs.readFile(DATA_FILE, 'utf8');
    let data = JSON.parse(content || '[]');
    const nuevoArray = data.filter(item => item.id !== id);
    if (nuevoArray.length === data.length) {
      return res.status(404).json({ error: 'Registro no encontrado' });
    }
    await fs.writeFile(DATA_FILE, JSON.stringify(nuevoArray, null, 2), 'utf8');
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);
});
