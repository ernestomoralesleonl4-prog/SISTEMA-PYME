CREATE DATABASE IF NOT EXISTS pyme_inventario;
USE pyme_inventario;

CREATE TABLE IF NOT EXISTS categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_cat VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL,
    id_categoria INT,
    FOREIGN KEY (id_categoria) REFERENCES categorias(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS movimientos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_prod INT,
    tipo ENUM('ENTRADA', 'SALIDA') NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_prod) REFERENCES productos(id) ON DELETE CASCADE
);

INSERT INTO categorias (nombre_cat) VALUES ('Electrónica'), ('Ropa'), ('Alimentos');
INSERT INTO productos (nombre, precio, stock, id_categoria) VALUES 
('Laptop', 15000.00, 3, 1),
('Mouse', 300.00, 20, 1);


SELECT * FROM productos;