// funciones de ayuda
async function fetchEntries() {
  const res = await fetch('/api/entries');
  if (!res.ok) throw new Error('Error al obtener registros');
  return res.json();
}

function render(entries) {
  const lista = document.getElementById('lista');
  if (!entries.length) {
    lista.innerHTML = '<p>No hay registros aún.</p>';
    return;
  }
  // crear html
  lista.innerHTML = entries.map(e => `
    <div class="card">
      <strong>${escapeHtml(e.nombre)}</strong> — ${escapeHtml(e.correo)}<br/>
      <small>${new Date(e.creadoEn).toLocaleString()}</small>
      <p>${escapeHtml(e.mensaje)}</p>
      <button data-id="${e.id}" class="del">Eliminar</button>
    </div>
  `).join('');
}

// Evitar XSS básico
function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

async function loadAndRender() {
  try {
    const entries = await fetchEntries();
    render(entries);
  } catch (err) {
    document.getElementById('lista').innerText = 'Error cargando registros.';
    console.error(err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('miForm');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const body = {
      nombre: formData.get('nombre'),
      correo: formData.get('correo'),
      mensaje: formData.get('mensaje')
    };

    try {
      const res = await fetch('/api/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        const err = await res.json();
        alert('Error: ' + (err.error || res.statusText));
        return;
      }

      // Limpiar formulario y recargar lista
      form.reset();
      await loadAndRender();
    } catch (err) {
      console.error(err);
      alert('Error al enviar datos');
    }
  });

  // Delegación para botón eliminar
  document.getElementById('lista').addEventListener('click', async (e) => {
    if (e.target.classList.contains('del')) {
      const id = e.target.dataset.id;
      if (!confirm('¿Eliminar este registro?')) return;
      try {
        const res = await fetch('/api/entries/' + id, { method: 'DELETE' });
        if (!res.ok) {
          const err = await res.json();
          alert('Error: ' + (err.error || res.statusText));
          return;
        }
        await loadAndRender();
      } catch (err) {
        console.error(err);
        alert('Error al eliminar');
      }
    }
  });

  // Cargar y mostrar al inicio
  loadAndRender();
});
