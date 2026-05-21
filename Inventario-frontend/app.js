const API_URL = "http://localhost:3000/api/productos";

const lista = document.getElementById("listaProductos");
const formulario = document.getElementById("formulario");
const alertasStock = document.getElementById("alertasStock");

const btnAgregar = document.getElementById("btnAgregar");
const btnGuardar = document.getElementById("guardar");
const btnCancelar = document.getElementById("cancelar");
const formTitulo = document.getElementById("formTitulo");

let editandoId = null; //Guardar Producto ID

// Obtener productos backend
async function cargarProductos() {
  try {
    const respuesta = await fetch(API_URL);
    const productos = await respuesta.json();
    
    lista.innerHTML = "";
    alertasStock.innerHTML = ""; 

    productos.forEach(p => {
      const div = document.createElement("div");
      div.classList.add("card");

      // Heurística de Nielsen
      if (p.stock < 5) {
        div.classList.add("stock-bajo");
        const aviso = document.createElement("div");
        aviso.className = "alerta-aviso";
        aviso.innerText = `¡Alerta! Stock bajo en: ${p.nombre} (${p.stock} unid.)`;
        alertasStock.appendChild(aviso);
      }

      div.innerHTML = `
        <h3>${p.nombre}</h3>
        <p>Precio: $${parseFloat(p.precio).toFixed(2)}</p>
        <p>Stock: ${p.stock} unidades</p>
        <button onclick="prepararEdicion(${p.id}, '${p.nombre}', ${p.precio}, ${p.stock})">Editar</button>
        <button onclick="eliminarProducto(${p.id})">Eliminar</button>
      `;

      lista.appendChild(div);
    });
  } catch (error) {
    console.error("Error al cargar los productos:", error);
  }
}

// Cargar datos de BDD
document.addEventListener("DOMContentLoaded", cargarProductos);

// Mostrar formulario para un producto nuevo
btnAgregar.onclick = () => {
  editandoId = null;
  formTitulo.innerText = "Nuevo Producto";
  document.getElementById("nombre").value = "";
  document.getElementById("precio").value = "";
  document.getElementById("stock").value = "";
  formulario.classList.remove("oculto");
};

// Cancelar formulario
btnCancelar.onclick = () => {
  formulario.classList.add("oculto");
};

// Guardar o editar producto
btnGuardar.onclick = async () => {
  const nombre = document.getElementById("nombre").value.trim();
  const precio = parseFloat(document.getElementById("precio").value);
  const stock = parseInt(document.getElementById("stock").value);

  //Validacion lado cliente
  if (!nombre || isNaN(precio) || isNaN(stock)) {
    alert("Por favor, rellene todos los campos.");
    return;
  }
  if (precio < 0 || stock < 0) {
    alert("Error: El precio y el stock no pueden ser numeros negativos.");
    return;
  }

  const datosProducto = { nombre, precio, stock };

  try {
    if (editandoId) {
      //Enviar actualización al servidor
      await fetch(`${API_URL}/${editandoId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datosProducto)
      });
      editandoId = null;
    } else {
      //Enviar inserción al servidor
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datosProducto)
      });
    }

    formulario.classList.add("oculto");
    cargarProductos(); // Recargar la lista con los datos actualizados
  } catch (error) {
    console.error("Error al guardar el producto:", error);
  }
};

// Preparar el formulario con los datos a editar
function prepararEdicion(id, nombre, precio, stock) {
  editandoId = id;
  formTitulo.innerText = "Editar Producto";
  document.getElementById("nombre").value = nombre;
  document.getElementById("precio").value = precio;
  document.getElementById("stock").value = stock;
  formulario.classList.remove("oculto");
}

// Eliminar producto
async function eliminarProducto(id) {
  if (confirm("¿Estas seguro de eliminar este producto de la Base de Datos?")) {
    try {
      await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });
      cargarProductos(); 
    } catch (error) {
      console.error("Error al eliminar el producto:", error);
    }
  }
}