"use strict";

const EMAIL_COMERCIAL = "recursosminerales.andes@gmail.com";
const PRODUCTOS_LOCALES = [
  { nombre: "Perforadora neumática YT27", categoria: "Perforadoras neumáticas", simbolo: "YT27", descripcion: "Equipo de perforación neumática para labores mineras. Consulte por la configuración requerida.", caracteristicas: [] },
  { nombre: "Pie de avance FT160A", categoria: "Accesorios y pies de avance", simbolo: "FT", descripcion: "Accesorio de avance para equipos de perforación. Confirme compatibilidad al cotizar.", caracteristicas: [] },
  { nombre: "Lubricador FY250", categoria: "Lubricación", simbolo: "FY", descripcion: "Elemento para sistemas de lubricación de equipos neumáticos. Consulte por compatibilidad.", caracteristicas: [] },
  { nombre: "Barras integrales de perforación", categoria: "Barras de perforación", simbolo: "BI", descripcion: "Barras de perforación integral para aplicaciones mineras. Consulte por medidas y configuración.", caracteristicas: [] },
  { nombre: "Barras cónicas de perforación", categoria: "Barras de perforación", simbolo: "BC", descripcion: "Barras cónicas para labores de perforación. Consulte por medidas y aplicación requerida.", caracteristicas: [] },
  { nombre: "Brocas y bits de perforación", categoria: "Brocas y bits", simbolo: "BB", descripcion: "Elementos de perforación para aplicaciones mineras. Selección según requerimiento de la operación.", caracteristicas: [] },
  { nombre: "Mangueras para aire comprimido", categoria: "Mangueras de aire", simbolo: "MA", descripcion: "Mangueras neumáticas para conducción de aire comprimido. Consulte por tipo y dimensión requerida.", caracteristicas: [] },
  { nombre: "Uniones y conexiones Chicago", categoria: "Conexiones y acoples", simbolo: "CH", descripcion: "Conexiones tipo Chicago para aplicaciones neumáticas. Verifique la conexión requerida al cotizar.", caracteristicas: [] },
  { nombre: "Accesorios de lubricación", categoria: "Lubricación", simbolo: "AL", descripcion: "Accesorios para aplicaciones de lubricación de equipos mineros. Consulte por requerimiento.", caracteristicas: [] },
  { nombre: "Repuestos para perforadoras", categoria: "Repuestos de perforadoras", simbolo: "RP", descripcion: "Repuestos para equipos de perforación. Indique equipo y componente requerido para cotizar.", caracteristicas: [] },
  { nombre: "Herramientas e insumos complementarios", categoria: "Herramientas e insumos complementarios", simbolo: "HI", descripcion: "Herramientas e insumos de apoyo para actividades mineras. Consulte por su requerimiento.", caracteristicas: [] }
];

function crearCorreoCotizacion(nombreProducto) {
  const subject = encodeURIComponent(`Solicitud de cotización: ${nombreProducto}`);
  const body = encodeURIComponent(`Hola, quisiera solicitar información y cotización para: ${nombreProducto}.\n\nPor favor, indicar disponibilidad y especificaciones aplicables.\n\nSaludos,`);
  return `mailto:${EMAIL_COMERCIAL}?subject=${subject}&body=${body}`;
}

function crearTarjetaProducto(producto) {
  const article = document.createElement("article");
  article.className = "product-card";

  const visual = document.createElement("div");
  visual.className = "product-visual";
  visual.setAttribute("aria-hidden", "true");
  const symbol = document.createElement("span");
  symbol.className = "product-symbol";
  symbol.textContent = producto.simbolo;
  const category = document.createElement("span");
  category.className = "product-category";
  category.textContent = producto.categoria;
  visual.append(symbol, category);

  const info = document.createElement("div");
  info.className = "product-info";
  const title = document.createElement("h2");
  title.textContent = producto.nombre;
  const description = document.createElement("p");
  description.textContent = producto.descripcion;
  const quoteLink = document.createElement("a");
  quoteLink.className = "button button-copper";
  quoteLink.href = crearCorreoCotizacion(producto.nombre);
  quoteLink.textContent = "Solicitar cotización";
  quoteLink.setAttribute("aria-label", `Solicitar cotización para ${producto.nombre}`);
  info.append(title, description, quoteLink);
  article.append(visual, info);
  return article;
}

document.addEventListener("DOMContentLoaded", async () => {
  const productGrid = document.querySelector("#product-grid");
  const searchInput = document.querySelector("#product-search");
  const categoryFilter = document.querySelector("#category-filter");
  const status = document.querySelector("#catalog-status");

  if (!productGrid || !searchInput || !categoryFilter || !status) return;

  let productos = PRODUCTOS_LOCALES;
  try {
    const response = await fetch("data/productos.json");
    if (!response.ok) throw new Error(`No se pudo cargar el catálogo (${response.status}).`);
    const catalogo = await response.json();
    if (!Array.isArray(catalogo) || catalogo.length === 0) {
      throw new Error("El catálogo no contiene productos válidos.");
    }
    productos = catalogo;
  } catch (error) {
    if (window.location.protocol !== "file:") {
      console.error("Error al cargar data/productos.json:", error);
    }
  }

  const categories = [...new Set(productos.map((product) => product.categoria))].sort((a, b) => a.localeCompare(b, "es"));
  categories.forEach((categoryName) => {
    const option = document.createElement("option");
    option.value = categoryName;
    option.textContent = categoryName;
    categoryFilter.append(option);
  });

  const render = () => {
    const query = searchInput.value.trim().toLocaleLowerCase("es");
    const selectedCategory = categoryFilter.value;
    const matches = productos.filter((product) => {
      const searchableText = `${product.nombre} ${product.categoria} ${product.descripcion}`.toLocaleLowerCase("es");
      return searchableText.includes(query) && (!selectedCategory || product.categoria === selectedCategory);
    });
    productGrid.replaceChildren(...matches.map(crearTarjetaProducto));
    status.textContent = matches.length === 1 ? "1 producto" : `${matches.length} productos`;

    if (matches.length === 0) {
      const empty = document.createElement("p");
      empty.className = "notice-box";
      empty.textContent = "No encontramos productos para esos filtros. Prueba otra búsqueda o escríbenos.";
      productGrid.append(empty);
    }
  };

  searchInput.addEventListener("input", render);
  categoryFilter.addEventListener("change", render);
  render();
});
