// dashboard.js - Lógica para gestionar los gastos con SQLite y OPFS

document.addEventListener("DOMContentLoaded", () => {
   // Función para cargar y mostrar los movimientos desde SQLite
  window.cargarGastos = function() {
    if (!window.db) return;

    try {
      // 1. Incluimos 'comprobante' en la consulta SQL
      const stmt = window.db.prepare(
        "SELECT id_gasto, monto, fecha, categoria, descripcion, comprobante FROM gastos WHERE estado_activo = 1 ORDER BY fecha DESC"
      );

      let html = "";
      let total = 0;

      while (stmt.step()) {
        const row = stmt.get();
        const [id_gasto, monto, fecha, categoria, descripcion, comprobante] = row;

        if (!monto || !categoria) continue;

        const montoNum = parseFloat(monto) || 0;
        total += montoNum;

        // 2. Si existe un comprobante, generamos un enlace para verlo
        const botonComprobante = comprobante 
          ? `<a href="${comprobante}" target="_blank" class="btn-link" style="margin-right: 10px; font-size: 0.85rem;">Ver Comprobante 🧾</a>` 
          : "";

        html += `
          <div class="gasto-item">
            <div class="gasto-info">
              <p><strong>${categoria}:</strong> ${descripcion || ""} (${fecha || ""})</p>
              <small>$${montoNum.toFixed(2)}</small>
            </div>
            <div class="gasto-actions">
              ${botonComprobante}
              <button class="btn-danger" type="button" onclick="eliminarGasto(${id_gasto})">Eliminar</button>
            </div>
          </div>
        `;
      }

      stmt.free();

      listaGastos.innerHTML = html || "<p style='font-size: 0.85rem; color: var(--text-muted); text-align: center;'>No hay gastos registrados.</p>";
      totalGastado.textContent = `$${total.toFixed(2)}`;
    } catch (error) {
      console.error("Error al cargar los gastos:", error);
    }
  };
    if (!window.db) return;

    try {
      const stmt = window.db.prepare(
        "SELECT id_gasto, monto, fecha, categoria, descripcion FROM gastos WHERE estado_activo = 1 ORDER BY fecha DESC"
      );

      let html = "";
      let total = 0;

      while (stmt.step()) {
        const row = stmt.get();
        const [id_gasto, monto, fecha, categoria, descripcion] = row;

        if (!monto || !categoria) continue;

        const montoNum = parseFloat(monto) || 0;
        total += montoNum;

        html += `
          <div class="gasto-item">
            <div class="gasto-info">
              <p><strong>${categoria}:</strong> ${descripcion || ""} (${fecha || ""})</p>
              <small>$${montoNum.toFixed(2)}</small>
            </div>
            <div class="gasto-actions">
              <button class="btn-danger" type="button" onclick="eliminarGasto(${id_gasto})">Eliminar</button>
            </div>
          </div>
        `;
      }

      stmt.free();

      listaGastos.innerHTML = html || "<p style='font-size: 0.85rem; color: var(--text-muted); text-align: center;'>No hay gastos registrados.</p>";
      totalGastado.textContent = `$${total.toFixed(2)}`;
    } catch (error) {
      console.error("Error al cargar los gastos:", error);
    }
  };

  // Escuchar cuando la base de datos esté lista
  window.addEventListener("dbReady", () => {
    window.cargarGastos();
  });

  // Si ya estuviera lista de antes, cargar de una vez
  if (window.db) {
    window.cargarGastos();
  }

  // Guardar un nuevo gasto al enviar el formulario
  if (gastoForm) {
    gastoForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!window.db) {
        alert("La base de datos aún se está conectando, aguardá un segundo.");
        return;
      }

      const monto = document.getElementById("gastoMonto").value;
      const fecha = document.getElementById("gastoFecha").value;
      const categoria = document.getElementById("gastoCategoria").value;
      const descripcion = document.getElementById("gastoDescripcion").value;
      const archivoComprobante = document.getElementById("comprobante")?.files?.[0];

      let comprobanteUrl = "";

      // Si el usuario seleccionó un comprobante, lo subimos a la API externa
      if (archivoComprobante) {
        const formData = new FormData();
        formData.append("image", archivoComprobante);

        try {
          const respuesta = await fetch("URL_DE_TU_API_DE_IMAGENES", {
            method: "POST",
            body: formData
          });
          const datosRespuesta = await respuesta.json();
          comprobanteUrl = datosRespuesta.url || datosRespuesta.data?.url || "";
        } catch (error) {
          console.error("Error al subir la imagen:", error);
          alert("Hubo un error al subir el comprobante.");
          return;
        }
      }

      try {
        const stmt = window.db.prepare(
          "INSERT INTO gastos (monto, fecha, categoria, descripcion, comprobante, estado_activo) VALUES (?, ?, ?, ?, ?, 1)"
        );
        stmt.run([monto, fecha, categoria, descripcion, comprobanteUrl]);
        stmt.free();

        if (typeof window.guardarBaseDatos === "function") {
          window.guardarBaseDatos();
        }

        gastoForm.reset();
        window.cargarGastos();
      } catch (error) {
        console.error("Error al guardar el gasto:", error);
      }
    });
  }

  // Función para baja lógica (estado_activo = 0)
  window.eliminarGasto = function(id_gasto) {
    if (!confirm("¿Estás seguro de eliminar este gasto?")) return;

    try {
      const stmt = window.db.prepare("UPDATE gastos SET estado_activo = 0 WHERE id_gasto = ?");
      stmt.run([id_gasto]);
      stmt.free();

      if (typeof window.guardarBaseDatos === "function") {
        window.guardarBaseDatos();
      }

      window.cargarGastos();
    } catch (error) {
      console.error("Error al eliminar el gasto:", error);
    }
  };
});
  // Función para baja lógica (estado_activo = 0)
  window.eliminarGasto = function(id_gasto) {
    if (!confirm("¿Estás seguro de eliminar este gasto?")) return;

    try {
      const stmt = window.db.prepare("UPDATE gastos SET estado_activo = 0 WHERE id_gasto = ?");
      stmt.run([id_gasto]);
      stmt.free();

      if (typeof window.guardarBaseDatos === "function") {
        window.guardarBaseDatos();
      }

      window.cargarGastos();
    } catch (error) {
      console.error("Error al eliminar el gasto:", error);
    }
  };

// =========================================================================
// MÓDULO 11 y 12: RESPALDO OPFS, IMPORTACIÓN/EXPORTACIÓN Y REPORTES CSV/PDF
// (PEGA ESTO AL FINAL DE TODO EN DASHBOARD.JS)
// =========================================================================

async function persistirEnOPFS(uint8ArrayData) {
  if (!('storage' in navigator && 'getDirectory' in navigator.storage)) return;
  const root = await navigator.storage.getDirectory();
  const fileHandle = await root.getFileHandle('sgg_database.sqlite', { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(uint8ArrayData);
  await writable.close();
}

// CP-11.2: Exportar la base de datos SQLite actual
document.getElementById('btnExportarSQLite')?.addEventListener('click', () => {
  try {
    const baseActiva = window.db || db;
    if (!baseActiva) {
      alert('La base de datos no está inicializada.');
      return;
    }
    const binaryArray = baseActiva.export();
    const blob = new Blob([binaryArray], { type: 'application/x-sqlite3' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respaldo_sgg_${new Date().toISOString().slice(0, 10)}.sqlite`;
    a.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error(error);
    alert('Error al exportar la base de datos.');
  }
});

// CP-11.3: Importar y restaurar archivo .sqlite
document.getElementById('inputImportarSQLite')?.addEventListener('change', async (e) => {
  const archivo = e.target.files[0];
  if (!archivo) return;
  try {
    const buffer = await archivo.arrayBuffer();
    const uint8Array = new Uint8Array(buffer);
    
    const header = new TextDecoder().decode(uint8Array.slice(0, 15));
    if (header !== 'SQLite format 3') {
      alert('El archivo seleccionado no es una base de datos SQLite válida.');
      return;
    }

    const SqlEngine = window.SQL || SQL;
    window.db = new SqlEngine.Database(uint8Array);
    await persistirEnOPFS(uint8Array);
    
    alert('Base de datos restaurada correctamente. Recargando panel...');
    location.reload();
  } catch (error) {
    console.error(error);
    alert('Error al importar el archivo SQLite.');
  }
});

function obtenerMovimientosUsuario() {
  const baseActiva = window.db || db;
  if (!baseActiva) return [];
  const usuario = localStorage.getItem('sgg_usuario_activo') || localStorage.getItem('sgg_user');
  
  const query = `SELECT * FROM gastos WHERE estado_activo = 1 ORDER BY fecha DESC`;

  try {
    const res = baseActiva.exec(query);
    if (!res || res.length === 0) return [];

    const columnas = res[0].columns;
    return res[0].values.map(fila => {
      const obj = {};
      columnas.forEach((col, i) => { obj[col] = fila[i]; });
      return obj;
    });
  } catch (err) {
    console.warn('No se pudo consultar la tabla de gastos:', err);
    return [];
  }
}

// CP-12.1: Exportar reporte en formato CSV (Compatible con Excel)
document.getElementById('btnExportarCSV')?.addEventListener('click', () => {
  const movimientos = obtenerMovimientosUsuario();
  if (movimientos.length === 0) {
    alert('No hay registros de gastos para exportar.');
    return;
  }

  const headers = Object.keys(movimientos[0]);
  const filas = movimientos.map(row =>
    headers.map(h => `"${String(row[h] ?? '').replace(/"/g, '""')}"`).join(';')
  );

  const csvContenido = '\uFEFF' + [headers.join(';'), ...filas].join('\n');
  const blob = new Blob([csvContenido], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `reporte_gastos_sgg_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});

// CP-12.2: Generar resumen consolidado para PDF
document.getElementById('btnReporteImprimible')?.addEventListener('click', () => {
  const movimientos = obtenerMovimientosUsuario();
  const usuario = localStorage.getItem('sgg_usuario_activo') || 'Usuario SGG';
  let totalGeneral = 0;

  const filasHTML = movimientos.map(m => {
    const monto = parseFloat(m.monto || 0);
    totalGeneral += monto;

    return `<tr>
      <td>${m.fecha || '-'}</td>
      <td>${m.categoria || '-'}</td>
      <td>${m.descripcion || '-'}</td>
      <td>${m.metodoPago || '-'}</td>
      <td style="text-align:right;">$${monto.toFixed(2)}</td>
    </tr>`;
  }).join('');

  const ventanaReporte = window.open('', '_blank');
  ventanaReporte.document.write(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Reporte Consolidado - SGG</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 24px; color: #0f172a; }
        h1 { font-size: 18px; margin-bottom: 4px; }
        .meta { color: #475569; font-size: 12px; margin-bottom: 20px; }
        .resumen { margin-bottom: 20px; padding: 12px; background: #f1f5f9; border-radius: 6px; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
        th { background: #334155; color: #ffffff; }
      </style>
    </head>
    <body>
      <h1>Sistema de Gestión de Gastos (SGG) — Reporte Consolidado</h1>
      <div class="meta">Usuario: <strong>${usuario}</strong> | Fecha de emisión: ${new Date().toLocaleDateString('es-AR')}</div>
      <div class="resumen">
        <strong>Total Acumulado:</strong> $${totalGeneral.toFixed(2)}
      </div>
      <table>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Categoría</th>
            <th>Descripción</th>
            <th>Método de Pago</th>
            <th style="text-align:right;">Monto</th>
          </tr>
        </thead>
        <tbody>
          ${filasHTML || '<tr><td colspan="5" style="text-align:center;">Sin movimientos registrados.</td></tr>'}
        </tbody>
      </table>
      <script>window.onload = () => { window.print(); };<\/script>
    </body>
    </html>
  `);
  ventanaReporte.document.close();
});

}); // Fin del addEventListener principal de dashboard.js