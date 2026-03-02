import { useEffect, useMemo, useState } from "react";
import { getHealth, listOrders, createOrder, deleteOrder } from "./api/orders";

const sample = {
  customerName: "Cliente Demo",
  items: [{ product: "Arepa", quantity: 2 }],
};

export default function App() {
  const [health, setHealth] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [error, setError] = useState("");
  const [jsonText, setJsonText] = useState(JSON.stringify(sample, null, 2));
  const [creating, setCreating] = useState(false);

  const apiBase = useMemo(() => import.meta.env.VITE_API_BASE || "/api", []);

  async function refresh() {
    setError("");
    setLoadingOrders(true);
    try {
      const data = await listOrders();
      // Si tu backend devuelve {content: []} o algo así, ajusta aquí
      setOrders(Array.isArray(data) ? data : data?.content || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingOrders(false);
    }
  }

  useEffect(() => {
    (async () => {
      try {
        const h = await getHealth();
        setHealth(h);
      } catch (e) {
        setHealth({ status: "DOWN", error: e.message });
      }
      refresh();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onCreate() {
    setError("");
    setCreating(true);
    try {
      const payload = JSON.parse(jsonText);
      await createOrder(payload);
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setCreating(false);
    }
  }

  async function onDelete(id) {
    setError("");
    try {
      await deleteOrder(id);
      await refresh();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div style={{ fontFamily: "system-ui", padding: 20, maxWidth: 980, margin: "0 auto" }}>
      <h1>Pedido App – Frontend</h1>
      <p style={{ marginTop: -8 }}>
        API base: <code>{apiBase}</code>
      </p>

      <section style={{ padding: 12, border: "1px solid #ddd", borderRadius: 10, marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>Estado del Backend</h3>
        <pre style={{ background: "#f7f7f7", padding: 10, borderRadius: 8, overflowX: "auto" }}>
          {JSON.stringify(health, null, 2)}
        </pre>
        <small>
          Si te falla: confirma que tu backend expone <code>/actuator/health</code> o cambia la ruta en{" "}
          <code>src/api/orders.js</code>.
        </small>
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "start" }}>
        <div style={{ padding: 12, border: "1px solid #ddd", borderRadius: 10 }}>
          <h3 style={{ marginTop: 0 }}>Crear Pedido (JSON)</h3>
          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            rows={12}
            style={{ width: "100%", fontFamily: "monospace", borderRadius: 8, border: "1px solid #ccc", padding: 10 }}
          />
          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <button onClick={onCreate} disabled={creating}>
              {creating ? "Creando..." : "Crear"}
            </button>
            <button onClick={() => setJsonText(JSON.stringify(sample, null, 2))}>
              Reset ejemplo
            </button>
          </div>
          <p style={{ marginTop: 10, fontSize: 13, color: "#444" }}>
            Esto te evita adivinar el schema: pegas el JSON que tu backend realmente espera y listo.
          </p>
        </div>

        <div style={{ padding: 12, border: "1px solid #ddd", borderRadius: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ marginTop: 0 }}>Pedidos</h3>
            <button onClick={refresh} disabled={loadingOrders}>
              {loadingOrders ? "Cargando..." : "Refrescar"}
            </button>
          </div>

          {error && (
            <div style={{ background: "#ffe8e8", border: "1px solid #ffb3b3", padding: 10, borderRadius: 8, marginBottom: 10 }}>
              <b>Error:</b> {error}
            </div>
          )}

          <div style={{ maxHeight: 360, overflow: "auto", border: "1px solid #eee", borderRadius: 8 }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={th}>id</th>
                  <th style={th}>pedido</th>
                  <th style={th}>acciones</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td style={td} colSpan={3}>No hay pedidos (o tu endpoint no devuelve lista).</td>
                  </tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o.id ?? JSON.stringify(o)}>
                      <td style={td}><code>{String(o.id ?? "-")}</code></td>
                      <td style={td}>
                        <pre style={{ margin: 0, background: "transparent" }}>
                          {JSON.stringify(o, null, 2)}
                        </pre>
                      </td>
                      <td style={td}>
                        <button onClick={() => onDelete(o.id)} disabled={o.id == null}>
                          Borrar
                        </button>
                        <div style={{ fontSize: 12, color: "#666", marginTop: 6 }}>
                          (si no hay <code>id</code>, ajusta el campo en tu backend o en el render)
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p style={{ fontSize: 13, color: "#444", marginTop: 10 }}>
            Si tu backend usa otra ruta (ej: <code>/api/v1/orders</code>), cámbialo en{" "}
            <code>src/api/orders.js</code> (paths), no en el UI.
          </p>
        </div>
      </section>
    </div>
  );
}

const th = { textAlign: "left", borderBottom: "1px solid #ddd", padding: 8, position: "sticky", top: 0, background: "#fff" };
const td = { borderBottom: "1px solid #eee", padding: 8, verticalAlign: "top" };