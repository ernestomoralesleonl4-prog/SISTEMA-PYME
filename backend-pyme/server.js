const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',      
    password: '1234',      
    database: 'pyme_inventario'
});

db.connect(err => {
    if (err) {
        console.error('Error interno de conexion:', err);
        return;
    }
    console.log('Conectado exitosamente a la Base de Datos de MySQL');
});

// Obtener productos
app.get('/api/productos', (req, res) => {
    const q = "SELECT * FROM productos";
    db.query(q, (err, data) => {
        if (err) {
            console.error(err); 
            return res.status(500).json({ error: "Ocurrio un error interno en el servidor al recuperar los datos." });
        }
        return res.json(data);
    });
});

// crear producto
app.post('/api/productos', (req, res) => {
    const { nombre, precio, stock } = req.body;

    // validacion doble en servidor
    if (!nombre || precio === undefined || stock === undefined) {
        return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }
    if (precio < 0 || stock < 0) {
        return res.status(400).json({ error: "El precio y el stock no pueden ser negativos" });
    }

    // anti sql insejction
    const q = "INSERT INTO productos (nombre, precio, stock) VALUES (?, ?, ?)";
    db.query(q, [nombre, precio, stock], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Error interno al intentar registrar el producto." });
        }
        
        const prodId = result.insertId;
        const qMov = "INSERT INTO movimientos (id_prod, tipo) VALUES (?, 'ENTRADA')";
        db.query(qMov, [prodId], (errMov) => {
            if (errMov) console.error("Error en bitacora de movimientos:", errMov);
        });
        
        return res.json({ id: prodId, nombre, precio, stock });
    });
});

// Editar producto
app.put('/api/productos/:id', (req, res) => {
    const { nombre, precio, stock } = req.body;
    const id = req.params.id;

    // Validacion doble en servidor
    if (!nombre || precio === undefined || stock === undefined) {
        return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }
    if (precio < 0 || stock < 0) {
        return res.status(400).json({ error: "El precio y el stock no pueden ser negativos" });
    }

    // Anti sql insejction
    const q = "UPDATE productos SET nombre = ?, precio = ?, stock = ? WHERE id = ?";
    db.query(q, [nombre, precio, stock, id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Error interno al intentar actualizar el producto." });
        }
        
        const tipoMov = stock < 5 ? 'SALIDA' : 'ENTRADA';
        db.query("INSERT INTO movimientos (id_prod, tipo) VALUES (?, ?)", [id, tipoMov]);

        return res.json({ message: "Producto actualizado con exito" });
    });
});

// Eliminar producto
app.delete('/api/productos/:id', (req, res) => {
    const id = req.params.id;
    const q = "DELETE FROM productos WHERE id = ?";
    
    db.query(q, [id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Error interno al intentar eliminar el producto." });
        }
        return res.json({ message: "Producto eliminado correctamente" });
    });
});

app.listen(3000, () => {
    console.log('Servidor del Backend corriendo en http://localhost:3000');
});