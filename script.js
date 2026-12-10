const articulos = Array.from(
  document.querySelectorAll(".catalogo article")
);

const cantidadCarrito = document.querySelector("#cantidad-carrito");
const totalCarrito = document.querySelector("#total-carrito");
const detalleCarrito = document.querySelector("#detalle-carrito");
const buscador = document.querySelector("#buscador");
const accesoCarrito = document.querySelector("#acceso-carrito");
const contadorCarrito = document.querySelector("#contador-carrito");
const encabezado = document.querySelector("header");

const formularioPedido = document.querySelector("#formulario-pedido");
const mensajePedido = document.querySelector("#mensaje-pedido");

let cantidadProductos = 0;
let total = 0;

const carrito = articulos.map((articulo, indice) => {
  const nombre = articulo.querySelector("h3").textContent.trim();
  const textoPrecio = articulo.querySelector(".precio").textContent.trim();

  // Convierte valores como "3,000" en el número 3000.
  const precio = Number(textoPrecio.replace(/[^\d]/g, ""));

  return {
    articulo,
    nombre,
    precio,
    cantidad: 0,
    indice
  };
});

function formatoPesos(valor) {
  return `$${valor.toLocaleString("es-CO")}`;
}

function actualizarCarrito() {
  cantidadProductos = carrito.reduce(
    (acumulado, producto) => acumulado + producto.cantidad,
    0
  );

  total = carrito.reduce(
    (acumulado, producto) => acumulado + producto.precio * producto.cantidad,
    0
  );

  cantidadCarrito.textContent = cantidadProductos;
  totalCarrito.textContent = formatoPesos(total);
  contadorCarrito.textContent = cantidadProductos;
  accesoCarrito.setAttribute(
    "aria-label",
    `Ver carrito: ${cantidadProductos} ${
      cantidadProductos === 1 ? "producto" : "productos"
    }`
  );

  const productosEnCarrito = carrito.filter(
    (producto) => producto.cantidad > 0
  );

  detalleCarrito.replaceChildren();

  if (productosEnCarrito.length === 0) {
    const mensajeVacio = document.createElement("li");
    mensajeVacio.className = "carrito-vacio";
    mensajeVacio.textContent = "Tu carrito está vacío.";
    detalleCarrito.append(mensajeVacio);
    return;
  }

  productosEnCarrito.forEach((producto) => {
    const articuloCarrito = document.createElement("li");
    articuloCarrito.className = "item-carrito";

    const informacion = document.createElement("div");
    informacion.className = "item-carrito-info";

    const nombre = document.createElement("strong");
    nombre.textContent = producto.nombre;

    const precioUnitario = document.createElement("span");
    precioUnitario.textContent = `Precio por unidad: ${formatoPesos(
      producto.precio
    )}`;
    informacion.append(nombre, precioUnitario);

    const controles = document.createElement("div");
    controles.className = "item-carrito-controles";

    const selectorCantidad = document.createElement("div");
    selectorCantidad.className = "selector-cantidad";
    selectorCantidad.setAttribute("aria-label", `Cantidad de ${producto.nombre}`);

    const botonDisminuir = crearBotonCarrito(
      "−",
      "disminuir",
      `Quitar una unidad de ${producto.nombre}`,
      producto.indice
    );

    const cantidad = document.createElement("span");
    cantidad.textContent = producto.cantidad;
    cantidad.setAttribute("aria-label", `Cantidad: ${producto.cantidad}`);

    const botonAumentar = crearBotonCarrito(
      "+",
      "aumentar",
      `Agregar una unidad de ${producto.nombre}`,
      producto.indice
    );

    selectorCantidad.append(botonDisminuir, cantidad, botonAumentar);

    const subtotal = document.createElement("strong");
    subtotal.textContent = `Subtotal: ${formatoPesos(
      producto.precio * producto.cantidad
    )}`;

    const botonEliminar = crearBotonCarrito(
      "Quitar",
      "eliminar",
      `Quitar ${producto.nombre} del carrito`,
      producto.indice
    );
    botonEliminar.className = "boton-quitar";

    controles.append(selectorCantidad, subtotal, botonEliminar);
    articuloCarrito.append(informacion, controles);
    detalleCarrito.append(articuloCarrito);
  });
}

function crearBotonCarrito(texto, accion, etiqueta, indiceProducto) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "control-cantidad";
  boton.textContent = texto;
  boton.setAttribute("aria-label", etiqueta);
  boton.dataset.accion = accion;
  boton.dataset.producto = indiceProducto;
  return boton;
}

carrito.forEach((producto) => {
  const boton = producto.articulo.querySelector("button");

  boton.addEventListener("click", () => {
    if (!Number.isFinite(producto.precio) || producto.precio <= 0) {
      alert("No se pudo leer el precio de este producto.");
      return;
    }

    producto.cantidad += 1;
    actualizarCarrito();
  });
});

detalleCarrito.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button[data-accion]");

  if (!boton || !detalleCarrito.contains(boton)) {
    return;
  }

  const producto = carrito[Number(boton.dataset.producto)];

  if (!producto) {
    return;
  }

  if (boton.dataset.accion === "aumentar") {
    producto.cantidad += 1;
  } else if (boton.dataset.accion === "disminuir") {
    producto.cantidad = Math.max(0, producto.cantidad - 1);
  } else if (boton.dataset.accion === "eliminar") {
    producto.cantidad = 0;
  }

  actualizarCarrito();
});

function actualizarAccesoCarrito() {
  accesoCarrito.classList.toggle(
    "acceso-carrito--flotante",
    window.scrollY > encabezado.offsetHeight
  );
}

window.addEventListener("scroll", actualizarAccesoCarrito, { passive: true });

buscador.addEventListener("input", () => {
  const textoBuscado = buscador.value.trim().toLowerCase();

  articulos.forEach((articulo) => {
    const nombre = articulo.querySelector("h3").textContent.toLowerCase();
    articulo.hidden = !nombre.includes(textoBuscado);
  });
});

formularioPedido.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const nombre = document.querySelector("#nombre").value.trim();
  const detalleEscrito = document
    .querySelector("#detalle-pedido")
    .value.trim();
  const telefono = document.querySelector("#telefono").value.trim();

  const productosSeleccionados = carrito
    .filter((producto) => producto.cantidad > 0)
    .map((producto) => {
      return `- ${producto.nombre}: ${producto.cantidad} x ${formatoPesos(
        producto.precio
      )}`;
    });

  const detalleCarritoTexto =
    productosSeleccionados.length > 0
      ? productosSeleccionados.join("\n")
      : "- No se agregaron productos desde el catálogo.";

  const mensaje = [
    `Pedido de: ${nombre}`,
    `Teléfono: ${telefono || "No indicado"}`,
    "",
    "Productos del carrito:",
    detalleCarritoTexto,
    "",
    `Total del carrito: ${formatoPesos(total)}`,
    "",
    "Detalle adicional:",
    detalleEscrito,
    "",
    "Este pedido fue preparado en la página de demostración."
  ].join("\n");

  mensajePedido.textContent =
    `${mensaje}\n\nEste mensaje todavía no se ha enviado a la empresa.`;
});

actualizarCarrito();
actualizarAccesoCarrito();