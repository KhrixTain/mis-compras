// Mis Compras - App lógica con localStorage + PWA
const LS_KEY = 'mis-compras-v1';

const fmtMoney = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 2 });

const state = {
  items: []
};

function cargar() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.items)) state.items = parsed.items;
    }
  } catch (e) {
    console.error('Error leyendo localStorage', e);
  }
}

function guardar() {
  localStorage.setItem(LS_KEY, JSON.stringify({ items: state.items }));
}

function parseNumber(input) {
  if (typeof input === 'number') return input;
  if (!input) return NaN;
  // Acepta coma o punto como separador decimal
  const normalized = String(input).trim().replace(/\./g, '#').replace(/,/g, '.').replace(/#/g, '');
  const n = Number.parseFloat(normalized);
  return Number.isFinite(n) ? n : NaN;
}

function render() {
  const ul = document.getElementById('lista');
  ul.innerHTML = '';
  let total = 0;
  let totalItems = 0;

  state.items.forEach(item => {
    const li = document.createElement('li');
    li.className = 'list-group-item';

    const datos = document.createElement('div');
    datos.className = 'item-datos';

    const nombre = document.createElement('div');
    nombre.className = 'item-nombre';
    nombre.textContent = item.nombre;

    const subtotal = document.createElement('div');
    subtotal.className = 'item-precio';
    const sub = item.cantidad * item.precio;
    subtotal.textContent = fmtMoney.format(sub);

    const meta = document.createElement('div');
    meta.className = 'text-muted small';
    meta.textContent = `${item.cantidad} × ${fmtMoney.format(item.precio)}`;

    datos.appendChild(nombre);
    datos.appendChild(subtotal);
    datos.appendChild(meta);

    const acciones = document.createElement('div');
    acciones.className = 'item-acciones';

    const btnEdit = document.createElement('button');
    btnEdit.className = 'btn btn-outline-primary btn-sm btn-icon';
    btnEdit.innerText = '✏️';
    btnEdit.title = 'Editar';
    btnEdit.addEventListener('click', () => editar(item.id));

    const btnDel = document.createElement('button');
    btnDel.className = 'btn btn-outline-danger btn-sm btn-icon';
    btnDel.innerText = '🗑️';
    btnDel.title = 'Eliminar';
    btnDel.addEventListener('click', () => eliminar(item.id));

    acciones.appendChild(btnEdit);
    acciones.appendChild(btnDel);

    li.appendChild(datos);
    li.appendChild(acciones);
    ul.appendChild(li);

    total += sub;
    totalItems += item.cantidad;
  });

  document.getElementById('total-precio').textContent = fmtMoney.format(total);
  document.getElementById('total-items').textContent = totalItems;
}

function agregar(nombre, cantidad, precio) {
  const id = Date.now();
  state.items.push({ id, nombre, cantidad, precio });
  guardar();
  render();
}

function eliminar(id) {
  state.items = state.items.filter(i => i.id !== id);
  guardar();
  render();
}

function editar(id) {
  const item = state.items.find(i => i.id === id);
  if (!item) return;

  // Cargamos el formulario con los datos y desplazamos a la parte superior
  document.getElementById('nombre').value = item.nombre;
  document.getElementById('cantidad').value = item.cantidad;
  document.getElementById('precio').value = String(item.precio).replace('.', ',');
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Cambiamos el botón a "Guardar cambios"
  const form = document.getElementById('form');
  const btn = form.querySelector('button[type=submit]');
  btn.textContent = '💾 Guardar cambios';
  form.dataset.editing = String(id);
}

function exportar() {
  const data = JSON.stringify({ items: state.items }, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'mis-compras-backup.json';
  a.click();
  URL.revokeObjectURL(url);
}

async function compartir() {
  try {
    const total = state.items.reduce((acc, i) => acc + i.cantidad * i.precio, 0);
    const lineas = state.items.map(i => `• ${i.nombre} — ${i.cantidad} × ${fmtMoney.format(i.precio)} = ${fmtMoney.format(i.cantidad * i.precio)}`);
    const texto = `Mis Compras\n\n${lineas.join('\n')}\n\nTotal: ${fmtMoney.format(total)}`;
    if (navigator.share) {
      await navigator.share({ title: 'Mis Compras', text: texto });
    } else {
      await navigator.clipboard.writeText(texto);
      alert('Resumen copiado al portapapeles.');
    }
  } catch (e) {
    console.warn('No se pudo compartir', e);
  }
}

function importarDesdeArchivo(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const json = JSON.parse(reader.result);
      if (Array.isArray(json.items)) {
        state.items = json.items.map(i => ({
          id: i.id ?? Date.now() + Math.random(),
          nombre: String(i.nombre ?? '').slice(0, 200),
          cantidad: Number.isFinite(i.cantidad) ? i.cantidad : 1,
          precio: Number.isFinite(i.precio) ? i.precio : 0
        }));
        guardar();
        render();
      } else {
        alert('Archivo inválido.');
      }
    } catch (e) {
      alert('No se pudo leer el archivo.');
    }
  };
  reader.readAsText(file);
}

function registrarServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(console.error);
  }
}

let deferredPrompt;
function manejarInstalacion() {
  const btn = document.getElementById('btn-install');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    btn.classList.remove('d-none');
  });
  btn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    btn.classList.add('d-none');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  cargar();
  render();
  registrarServiceWorker();
  manejarInstalacion();

  const form = document.getElementById('form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = document.getElementById('nombre').value.trim();
    const cantidad = parseInt(document.getElementById('cantidad').value, 10);
    const precioNum = parseNumber(document.getElementById('precio').value);

    if (!nombre) return alert('Indicá un nombre.');
    if (!Number.isFinite(cantidad) || cantidad <= 0) return alert('Cantidad inválida.');
    if (!Number.isFinite(precioNum) || precioNum < 0) return alert('Precio inválido.');

    const editing = form.dataset.editing;
    if (editing) {
      const id = Number(editing);
      const item = state.items.find(i => i.id === id);
      if (item) {
        item.nombre = nombre;
        item.cantidad = cantidad;
        item.precio = precioNum;
      }
      delete form.dataset.editing;
      form.querySelector('button[type=submit]').textContent = '➕ Agregar';
    } else {
      agregar(nombre, cantidad, precioNum);
    }

    guardar();
    render();
    form.reset();
    document.getElementById('cantidad').value = 1;
  });

  document.getElementById('btn-export').addEventListener('click', exportar);
  document.getElementById('btn-share').addEventListener('click', compartir);
  document.getElementById('btn-clear').addEventListener('click', () => {
    if (confirm('¿Seguro que querés borrar todo?')) {
      state.items = [];
      guardar();
      render();
    }
  });
  document.getElementById('input-import').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) importarDesdeArchivo(file);
    e.target.value = '';
  });
});
