const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = 3000;

const db = new Database(
    path.join(__dirname, 'ordenes.db')
);

db.exec(`
    CREATE TABLE IF NOT EXISTS ordenes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        equipo TEXT,
        cliente TEXT,
        fecha TEXT,
        tecnico TEXT,
        descripcion TEXT,
        estado TEXT DEFAULT 'abierta'
    )
`);

console.log('Base de datos conectada correctamente');

app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'sitiowebcl.html'));
});

app.get('/ordenes', (req, res) => {
    const ordenes = db.prepare('SELECT * FROM ordenes ORDER BY id DESC').all();
    res.json(ordenes);
});

app.post('/ordenes', (req, res) => {
    const { equipo, cliente, fecha, tecnico, descripcion, estado } = req.body;

    const consulta = db.prepare(`
        INSERT INTO ordenes (equipo, cliente, fecha, tecnico, descripcion, estado)
        VALUES (?, ?, ?, ?, ?, ?)
    `);

    const resultado = consulta.run(
        equipo,
        cliente,
        fecha,
        tecnico,
        descripcion,
        estado || 'abierta'
    );

    res.json({
        mensaje: 'Orden registrada correctamente',
        id: resultado.lastInsertRowid
    });
});

app.put('/ordenes/:id', (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;

    const consulta = db.prepare('UPDATE ordenes SET estado = ? WHERE id = ?');
    consulta.run(estado, id);

    res.json({ mensaje: 'Estado actualizado correctamente' });
});

app.delete('/ordenes/:id', (req, res) => {
    const { id } = req.params;

    const consulta = db.prepare('DELETE FROM ordenes WHERE id = ?');
    consulta.run(id);

    res.json({ mensaje: 'Orden eliminada correctamente' });
});

app.listen(PORT, () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
});