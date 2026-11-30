let ordenes = [];

const contenedorOrdenes = document.getElementById('contenedor-ordenes');
const contadorOrdenes = document.getElementById('contador');
const formOrden = document.getElementById('form-orden');
const inputBuscador = document.getElementById('input-buscador');

const statTotal = document.getElementById('stat-total');
const statAbiertas = document.getElementById('stat-abiertas');
const statCerradas = document.getElementById('stat-cerradas');

const btnTodas = document.getElementById('btn-todas');
const btnAbiertas = document.getElementById('btn-abiertas');
const btnCerradas = document.getElementById('btn-cerradas');

let filtroActual = 'todas';

function actualizarEstadisticas() {
  const total = ordenes.length;
  const abiertas = ordenes.filter(o => o.estado === 'abierta').length;
  const cerradas = ordenes.filter(o => o.estado === 'cerrada').length;

  statTotal.textContent = total;
  statAbiertas.textContent = abiertas;
  statCerradas.textContent = cerradas;
}

async function cargarOrdenesDesdeServidor() {
  try {
    const respuesta = await fetch('/ordenes');
    ordenes = await respuesta.json();
    actualizarEstadisticas();
    aplicarFiltroActual();
  } catch (error) {
    console.error('Error al cargar órdenes:', error);
    contenedorOrdenes.innerHTML = '<p>Error al conectar con el servidor.</p>';
  }
}

function mostrarOrdenes(lista) {
  contenedorOrdenes.innerHTML = '';

  if (lista.length === 0) {
    contenedorOrdenes.innerHTML = '<p class="sin-resultados">No hay órdenes en este estado o coincidencia</p>';
    contadorOrdenes.textContent = `Mostrando 0 de ${ordenes.length} órdenes`;
    return;
  }

  contadorOrdenes.textContent = `Mostrando ${lista.length} de ${ordenes.length} órdenes`;

  lista.forEach(orden => {
    const tarjeta = document.createElement('div');
    tarjeta.className = `tarjeta-orden estado-${orden.estado}`;

    const opcionAbiertaDisabled = orden.estado === 'cerrada' ? 'disabled' : '';

    tarjeta.innerHTML = `
      <div class="tarjeta-header">
        <h3>${orden.equipo} <span class="badge-id">#${orden.id}</span></h3>
        <button class="btn-eliminar" onclick="eliminarOrden(${orden.id})">Eliminar</button>
      </div>
      <p><strong>Cliente:</strong> ${orden.cliente || 'N/A'}</p>
      <p><strong>Fecha:</strong> ${orden.fecha}</p>
      <p><strong>Técnico:</strong> ${orden.tecnico || 'N/A'}</p>
      <p><strong>Descripción:</strong> ${orden.descripcion || 'Sin descripción'}</p>
      <div class="tarjeta-footer">
        <label><strong>Estado:</strong></label>
        <select onchange="cambiarEstado(${orden.id}, this.value)">
          <option value="abierta" ${orden.estado === 'abierta' ? 'selected' : ''} ${opcionAbiertaDisabled}>abierta</option>
          <option value="cerrada" ${orden.estado === 'cerrada' ? 'selected' : ''}>cerrada</option>
        </select>
      </div>
    `;
    contenedorOrdenes.appendChild(tarjeta);
  });
}

window.cambiarEstado = async function(id, nuevoEstado) {
  const orden = ordenes.find(o => o.id === id);
  if (!orden) return;

  if (orden.estado === 'cerrada' && nuevoEstado === 'abierta') {
    alert("Regla de negocio: Una orden cerrada no puede volver a estar abierta.");
    aplicarFiltroActual();
    return;
  }

  try {
    await fetch(`/ordenes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado: nuevoEstado })
    });

    await cargarOrdenesDesdeServidor();
  } catch (error) {
    console.error('Error al actualizar estado:', error);
  }
};

window.eliminarOrden = async function(id) {
  const confirmar = confirm(`¿Seguro que deseas eliminar la orden #${id}?`);
  if (!confirmar) return;

  try {
    await fetch(`/ordenes/${id}`, {
      method: 'DELETE'
    });

    await cargarOrdenesDesdeServidor();
  } catch (error) {
    console.error('Error al eliminar orden:', error);
  }
};

function actualizarBotonesFiltro(botonActivo) {
  [btnTodas, btnAbiertas, btnCerradas].forEach(btn => btn.classList.remove('activo'));
  botonActivo.classList.add('activo');
}

function aplicarFiltroActual() {
  const textoBusqueda = inputBuscador.value.toLowerCase().trim();

  let listaFiltrada = ordenes;
  if (filtroActual === 'abierta') {
    listaFiltrada = ordenes.filter(o => o.estado === 'abierta');
  } else if (filtroActual === 'cerrada') {
    listaFiltrada = ordenes.filter(o => o.estado === 'cerrada');
  }

  if (textoBusqueda !== '') {
    listaFiltrada = listaFiltrada.filter(o => {
      const equipo = (o.equipo || '').toLowerCase();
      const cliente = (o.cliente || '').toLowerCase();
      const descripcion = (o.descripcion || '').toLowerCase();

      return equipo.includes(textoBusqueda) || 
             cliente.includes(textoBusqueda) || 
             descripcion.includes(textoBusqueda);
    });
  }

  mostrarOrdenes(listaFiltrada);
}

btnTodas.addEventListener('click', () => {
  filtroActual = 'todas';
  actualizarBotonesFiltro(btnTodas);
  aplicarFiltroActual();
});

btnAbiertas.addEventListener('click', () => {
  filtroActual = 'abierta';
  actualizarBotonesFiltro(btnAbiertas);
  aplicarFiltroActual();
});

btnCerradas.addEventListener('click', () => {
  filtroActual = 'cerrada';
  actualizarBotonesFiltro(btnCerradas);
  aplicarFiltroActual();
});

inputBuscador.addEventListener('input', () => {
  aplicarFiltroActual();
});

formOrden.addEventListener('submit', async (e) => {
  e.preventDefault();

  document.getElementById('error-equipo').textContent = '';
  document.getElementById('error-fecha').textContent = '';
  document.getElementById('error-descripcion').textContent = '';

  const equipo = document.getElementById('equipo').value.trim();
  const cliente = document.getElementById('cliente').value.trim();
  const fecha = document.getElementById('fecha').value;
  const tecnico = document.getElementById('tecnico').value.trim();
  const descripcion = document.getElementById('descripcion').value.trim();

  let hayError = false;

  if (!equipo) {
    document.getElementById('error-equipo').textContent = 'El equipo es obligatorio.';
    hayError = true;
  }

  const hoy = new Date().toISOString().split('T')[0];
  if (!fecha) {
    document.getElementById('error-fecha').textContent = 'Debe seleccionar una fecha.';
    hayError = true;
  } else if (fecha > hoy) {
    document.getElementById('error-fecha').textContent = 'La fecha no puede ser futura.';
    hayError = true;
  }

  if (descripcion.length < 10) {
    document.getElementById('error-descripcion').textContent = 'La descripción debe tener al menos 10 caracteres.';
    hayError = true;
  }

  if (hayError) return;

  const nuevaOrden = {
    equipo,
    cliente,
    fecha,
    tecnico,
    descripcion,
    estado: 'abierta'
  };

  try {
    await fetch('/ordenes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nuevaOrden)
    });

    formOrden.reset();
    await cargarOrdenesDesdeServidor();
  } catch (error) {
    console.error('Error al crear la orden:', error);
  }
});

cargarOrdenesDesdeServidor();