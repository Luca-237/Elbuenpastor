import React, { useState, useMemo } from 'react';
import './AdminPedidosTab.css';

export default function AdminPedidosTab({
  pedidos = [],
  onUpdatePedidoEstado,
  onDeletePedido,
  onRefreshPedidos,
}) {
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [busqueda, setBusqueda] = useState('');

  // ── ESTADOS CANÓNICOS: Recibido | En camino | Entregado ──
  const ESTADOS_MAP = {
    recibido: { label: 'Recibido', icon: 'inbox', class: 'status-badge-recibido' },
    en_camino: { label: 'En camino', icon: 'local_shipping', class: 'status-badge-en_camino' },
    entregado: { label: 'Entregado', icon: 'task_alt', class: 'status-badge-entregado' },
    // Aliases para retrocompatibilidad
    pendiente: { label: 'Recibido', icon: 'inbox', class: 'status-badge-recibido' },
    borrador: { label: 'Recibido', icon: 'inbox', class: 'status-badge-recibido' },
    en_preparacion: { label: 'En camino', icon: 'local_shipping', class: 'status-badge-en_camino' },
    confirmado: { label: 'En camino', icon: 'local_shipping', class: 'status-badge-en_camino' },
    despachado: { label: 'En camino', icon: 'local_shipping', class: 'status-badge-en_camino' },
    enviado: { label: 'En camino', icon: 'local_shipping', class: 'status-badge-en_camino' },
    cancelado: { label: 'Cancelado', icon: 'cancel', class: 'status-badge-cancelado' },
  };

  const normalizarEstado = (estado) => {
    if (!estado || estado === 'pendiente' || estado === 'borrador') return 'recibido';
    if (estado === 'en_preparacion' || estado === 'confirmado' || estado === 'despachado' || estado === 'enviado') return 'en_camino';
    if (estado === 'entregado') return 'entregado';
    return estado;
  };

  // ── CÁLCULO DE KPIS Y MÉTRICAS ──
  const kpis = useMemo(() => {
    const total = pedidos.length;
    const recibidos = pedidos.filter((p) => normalizarEstado(p.estado) === 'recibido').length;
    const enCamino = pedidos.filter((p) => normalizarEstado(p.estado) === 'en_camino').length;
    const entregados = pedidos.filter((p) => normalizarEstado(p.estado) === 'entregado').length;
    const totalFacturado = pedidos
      .filter((p) => p.estado !== 'cancelado')
      .reduce((sum, p) => sum + (Number(p.total) || 0), 0);

    return { total, recibidos, enCamino, entregados, totalFacturado };
  }, [pedidos]);

  // ── FILTRADO Y BÚSQUEDA ──
  const pedidosFiltrados = useMemo(() => {
    return pedidos.filter((p) => {
      const estNorm = normalizarEstado(p.estado);
      if (filtroEstado !== 'todos' && estNorm !== filtroEstado) {
        return false;
      }

      if (busqueda.trim()) {
        const q = busqueda.toLowerCase().trim();
        const num = (p.numeroPedido || '').toLowerCase();
        const cliente = (p.clienteNombre || '').toLowerCase();
        const tel = (p.clienteTelefono || p.cliente?.telefono || '').toLowerCase();
        const ciudad = (p.direccionEntrega?.ciudad || '').toLowerCase();

        return num.includes(q) || cliente.includes(q) || tel.includes(q) || ciudad.includes(q);
      }

      return true;
    });
  }, [pedidos, filtroEstado, busqueda]);

  // Formato de moneda
  const formatPrecio = (num) => {
    return `$ ${Number(num || 0).toLocaleString('es-AR')}`;
  };

  // Formato de fecha
  const formatFecha = (isoString) => {
    if (!isoString) return 'Hoy';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  // Generador de enlace WhatsApp para el cliente
  const getWhatsAppLink = (pedido) => {
    // Sin teléfono del cliente no hay enlace (antes caía al número del propio taller)
    const rawTel = pedido.clienteTelefono || pedido.cliente?.telefono || '';
    const cleanTel = rawTel.replace(/\D/g, '');
    if (cleanTel.length < 8) return null;
    const estadoObj = ESTADOS_MAP[normalizarEstado(pedido.estado)] || { label: pedido.estado };

    const itemsResumen = (pedido.items || [])
      .map((it) => `• ${it.cantidad}x ${it.modeloNombre} (${it.tamanoNombre})`)
      .join('\n');

    const mensaje = `🕊️ *Taller Litúrgico El Buen Pastor*
Paz y bien, estimado/a *${pedido.clienteNombre}*.
Nos comunicamos respecto a su pedido *#${pedido.numeroPedido || 'PEDIDO'}*.

*Estado actual:* ${estadoObj.label}
*Total:* ${formatPrecio(pedido.total)}

*Detalle de artículos:*
${itemsResumen}

Quedamos a su entera disposición ante cualquier consulta para la celebración sagrada.`;

    return `https://wa.me/${cleanTel}?text=${encodeURIComponent(mensaje)}`;
  };

  return (
    <div className="admin-pedidos-wrapper animate-fade-in">
      {/* ── KPI METRICS BAR: Recibidos, En camino, Entregados ── */}
      <div className="pedidos-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon-wrap kpi-icon-total">
            <span className="material-symbols-rounded">receipt_long</span>
          </div>
          <div className="kpi-content">
            <span className="kpi-value">{kpis.total}</span>
            <span className="kpi-label">Total Pedidos</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrap kpi-icon-received">
            <span className="material-symbols-rounded">inbox</span>
          </div>
          <div className="kpi-content">
            <span className="kpi-value">{kpis.recibidos}</span>
            <span className="kpi-label">Recibidos</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrap kpi-icon-onway">
            <span className="material-symbols-rounded">local_shipping</span>
          </div>
          <div className="kpi-content">
            <span className="kpi-value">{kpis.enCamino}</span>
            <span className="kpi-label">En camino</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrap kpi-icon-delivered">
            <span className="material-symbols-rounded">task_alt</span>
          </div>
          <div className="kpi-content">
            <span className="kpi-value">{kpis.entregados}</span>
            <span className="kpi-label">Entregados</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrap kpi-icon-revenue">
            <span className="material-symbols-rounded">payments</span>
          </div>
          <div className="kpi-content">
            <span className="kpi-value">{formatPrecio(kpis.totalFacturado)}</span>
            <span className="kpi-label">Facturación Total</span>
          </div>
        </div>
      </div>

      {/* ── TOOLBAR: FILTROS POR ESTADO Y BÚSQUEDA ── */}
      <div className="pedidos-toolbar">
        <div className="pedidos-filter-chips">
          <button
            type="button"
            className={`filter-chip-btn ${filtroEstado === 'todos' ? 'active' : ''}`}
            onClick={() => setFiltroEstado('todos')}
          >
            <span>Todos</span>
            <span className="chip-count">{pedidos.length}</span>
          </button>

          <button
            type="button"
            className={`filter-chip-btn ${filtroEstado === 'recibido' ? 'active' : ''}`}
            onClick={() => setFiltroEstado('recibido')}
          >
            <span className="material-symbols-rounded" style={{ fontSize: '15px' }}>inbox</span>
            <span>Recibidos</span>
            <span className="chip-count">{kpis.recibidos}</span>
          </button>

          <button
            type="button"
            className={`filter-chip-btn ${filtroEstado === 'en_camino' ? 'active' : ''}`}
            onClick={() => setFiltroEstado('en_camino')}
          >
            <span className="material-symbols-rounded" style={{ fontSize: '15px' }}>local_shipping</span>
            <span>En camino</span>
            <span className="chip-count">{kpis.enCamino}</span>
          </button>

          <button
            type="button"
            className={`filter-chip-btn ${filtroEstado === 'entregado' ? 'active' : ''}`}
            onClick={() => setFiltroEstado('entregado')}
          >
            <span className="material-symbols-rounded" style={{ fontSize: '15px' }}>task_alt</span>
            <span>Entregados</span>
            <span className="chip-count">{kpis.entregados}</span>
          </button>
        </div>

        {/* Buscador de pedidos */}
        <div className="pedidos-search-wrap">
          <span className="material-symbols-rounded pedidos-search-icon">search</span>
          <input
            type="text"
            className="pedidos-search-input"
            placeholder="Buscar por cliente, N° pedido, ciudad..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
      </div>

      {/* ── LISTADO DE TARJETAS DE PEDIDOS ── */}
      {pedidosFiltrados.length === 0 ? (
        <div className="no-pedidos-banner">
          <span className="material-symbols-rounded no-pedidos-icon">inbox</span>
          <h3 className="no-pedidos-title">No hay pedidos en este estado</h3>
          <p className="no-pedidos-desc">
            {busqueda
              ? `No se encontraron pedidos que coincidan con "${busqueda}".`
              : 'Los pedidos y cotizaciones que ingresen desde la tienda o WhatsApp aparecerán aquí.'}
          </p>
          {(filtroEstado !== 'todos' || busqueda) && (
            <button
              type="button"
              className="admin-cancel-btn"
              onClick={() => {
                setFiltroEstado('todos');
                setBusqueda('');
              }}
            >
              Restablecer Filtros
            </button>
          )}
        </div>
      ) : (
        <div className="pedidos-cards-stack">
          {pedidosFiltrados.map((pedido) => {
            const pedidoId = pedido._id || pedido.id;
            const estadoNorm = normalizarEstado(pedido.estado);
            const estadoConfig = ESTADOS_MAP[estadoNorm] || {
              label: estadoNorm,
              icon: 'help',
              class: 'status-badge-recibido',
            };

            return (
              <div key={pedidoId} className="pedido-admin-card">
                {/* 1. Header de la Tarjeta */}
                <div className="pedido-card-header">
                  <div className="pedido-meta-left">
                    <span className="pedido-code">
                      <span className="material-symbols-rounded pedido-code-icon">receipt</span>
                      {pedido.numeroPedido || `PED-${pedidoId.slice(-6)}`}
                    </span>
                    <span className="pedido-date-badge">
                      <span className="material-symbols-rounded" style={{ fontSize: '15px' }}>schedule</span>
                      {formatFecha(pedido.createdAt || pedido.fecha)}
                    </span>
                  </div>

                  <div className="pedido-status-selector-wrap">
                    <span className={`status-badge-pill ${estadoConfig.class}`}>
                      <span className="material-symbols-rounded" style={{ fontSize: '14px' }}>
                        {estadoConfig.icon}
                      </span>
                      {estadoConfig.label}
                    </span>

                    <select
                      className="status-select-native"
                      value={estadoNorm}
                      onChange={(e) => onUpdatePedidoEstado(pedidoId, e.target.value)}
                      title="Cambiar estado del pedido"
                    >
                      <option value="recibido">📥 Recibido</option>
                      <option value="en_camino">🚚 En camino</option>
                      <option value="entregado">✅ Entregado</option>
                    </select>
                  </div>
                </div>

                {/* 2. Cuerpo: Datos del Cliente e Ítems Solicitados */}
                <div className="pedido-card-body">
                  <div className="pedido-customer-info">
                    <span className="customer-heading">
                      <span className="material-symbols-rounded">church</span>
                      Comunidad Parroquial / Cliente
                    </span>
                    <h4 className="customer-name">{pedido.clienteNombre}</h4>

                    {(pedido.clienteTelefono || pedido.cliente?.telefono) && (
                      <div className="customer-detail-line">
                        <span className="material-symbols-rounded">phone</span>
                        <span>{pedido.clienteTelefono || pedido.cliente?.telefono}</span>
                      </div>
                    )}

                    {(pedido.clienteEmail || pedido.cliente?.email) && (
                      <div className="customer-detail-line">
                        <span className="material-symbols-rounded">mail</span>
                        <span>{pedido.clienteEmail || pedido.cliente?.email}</span>
                      </div>
                    )}

                    {pedido.direccionEntrega?.ciudad && (
                      <div className="customer-detail-line">
                        <span className="material-symbols-rounded">location_on</span>
                        <span>
                          {pedido.direccionEntrega.calle ? `${pedido.direccionEntrega.calle} ${pedido.direccionEntrega.numero || ''}, ` : ''}
                          {pedido.direccionEntrega.ciudad}, {pedido.direccionEntrega.provincia}
                        </span>
                      </div>
                    )}

                    {pedido.notas && (
                      <div className="pedido-notes-box">
                        <strong>Nota / Intención:</strong> {pedido.notas}
                      </div>
                    )}
                  </div>

                  {/* Tabla de Artículos Litúrgicos */}
                  <div className="pedido-items-table-wrap">
                    <table className="pedido-items-table">
                      <thead>
                        <tr>
                          <th>Artículo Litúrgico</th>
                          <th>Medida Canónica</th>
                          <th style={{ textAlign: 'center' }}>Cant.</th>
                          <th style={{ textAlign: 'right' }}>P. Unitario</th>
                          <th style={{ textAlign: 'right' }}>Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(pedido.items || []).map((it, idx) => (
                          <tr key={idx}>
                            <td className="item-name-cell">
                              {it.modeloNombre || it.modelo}
                              <span className="item-sku-tag">{it.sku}</span>
                            </td>
                            <td>
                              <span className="item-size-pill">
                                {it.tamanoNombre || it.tamano || 'Estándar'}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center', fontWeight: '700' }}>
                              x {it.cantidad}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              {formatPrecio(it.precioUnitario)}
                            </td>
                            <td style={{ textAlign: 'right', fontWeight: '700', color: '#231F1C' }}>
                              {formatPrecio(it.subtotal || it.cantidad * it.precioUnitario)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 3. Footer: Total y Botones de Acción */}
                <div className="pedido-card-footer">
                  <div className="pedido-total-block">
                    <span className="pedido-total-label">Total del Pedido:</span>
                    <span className="pedido-total-amount">{formatPrecio(pedido.total)}</span>
                  </div>

                  <div className="pedido-actions-right">
                    {getWhatsAppLink(pedido) && (
                      <a
                        href={getWhatsAppLink(pedido)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-whatsapp-order"
                        title="Contactar al cliente con el desglose del pedido"
                      >
                        <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>chat</span>
                        WhatsApp Cliente
                      </a>
                    )}

                    <button
                      type="button"
                      className="btn-delete-order"
                      onClick={() => {
                        if (window.confirm(`¿Eliminar el pedido #${pedido.numeroPedido || pedidoId}?`)) {
                          onDeletePedido(pedidoId);
                        }
                      }}
                      title="Eliminar registro de pedido"
                    >
                      <span className="material-symbols-rounded" style={{ fontSize: '16px' }}>delete</span>
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
