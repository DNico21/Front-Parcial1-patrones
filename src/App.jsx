import { useEffect, useMemo, useState } from "react";
import { productosAPI } from "./api/productos";
import { Trash2, Edit2, Plus, Check, X } from "lucide-react";

const emptyForm = {
  nombre: "",
  descripcion: "",
  precio: "0.01",
  stockDisponible: 0,
  activo: true,
};

export default function App() {
  const [tab, setTab] = useState("todos");
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [checkNombre, setCheckNombre] = useState("");
  const [checkResult, setCheckResult] = useState(null);

  const apiBase = useMemo(() => import.meta.env.VITE_API_BASE || "/api", []);

  async function cargar() {
    setError("");
    setLoading(true);
    try {
      const data =
        tab === "activos"
          ? await productosAPI.listarActivos()
          : await productosAPI.listar();
      setProductos(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  function onChangeField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function startEdit(p) {
    setEditingId(p.id);
    setForm({
      nombre: p.nombre ?? "",
      descripcion: p.descripcion ?? "",
      precio: p.precio != null ? String(p.precio) : "0.01",
      stockDisponible: p.stockDisponible ?? 0,
      activo: p.activo ?? true,
    });
  }

  function validateLocal(payload) {
    if (!payload.nombre || !payload.nombre.trim()) return "El nombre es obligatorio.";
    const n = payload.nombre.trim();
    if (n.length < 3 || n.length > 100) return "El nombre debe tener entre 3 y 100 caracteres.";

    if (payload.descripcion && payload.descripcion.length > 500)
      return "La descripción no puede exceder 500 caracteres.";

    if (payload.precio == null || payload.precio === "") return "El precio es obligatorio.";
    const precioNum = Number(payload.precio);
    if (Number.isNaN(precioNum)) return "El precio debe ser un número válido.";
    if (precioNum < 0.01) return "El precio debe ser mayor a 0 (mínimo 0.01).";
    if (precioNum > 999999.99) return "El precio no puede exceder 999,999.99.";

    if (payload.stockDisponible != null && payload.stockDisponible !== "") {
      const stockNum = Number(payload.stockDisponible);
      if (!Number.isInteger(stockNum)) return "El stock debe ser un entero.";
      if (stockNum < 0) return "El stock no puede ser negativo.";
      if (stockNum > 999999) return "El stock no puede exceder 999,999.";
    }

    return "";
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      const payload = {
        nombre: String(form.nombre || "").trim(),
        descripcion: String(form.descripcion || "").trim() || null,
        precio: form.precio === "" ? null : Number(form.precio),
        stockDisponible:
          form.stockDisponible === "" || form.stockDisponible == null
            ? null
            : Number(form.stockDisponible),
        activo: Boolean(form.activo),
      };

      const msg = validateLocal({
        ...payload,
        descripcion: payload.descripcion ?? "",
      });
      if (msg) throw new Error(msg);

      if (editingId == null) {
        await productosAPI.crear(payload);
      } else {
        await productosAPI.actualizar(editingId, payload);
      }

      startCreate();
      await cargar();
    } catch (e2) {
      setError(e2.message);
    }
  }

  async function onDelete(id) {
    if (!confirm("¿Seguro que quieres eliminar este producto?")) return;
    setError("");
    try {
      await productosAPI.eliminar(id);
      await cargar();
    } catch (e) {
      setError(e.message);
    }
  }

  async function onCheckNombre() {
    setError("");
    setCheckResult(null);
    try {
      if (!checkNombre.trim()) throw new Error("Escribe un nombre.");
      const exists = await productosAPI.existePorNombre(checkNombre.trim());
      setCheckResult(Boolean(exists));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div style={styles.container}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Raleway:wght@300;400;500;600&display=swap');

        * {
          font-family: 'Raleway', sans-serif;
        }

        h1, h2, h3, h4, h5, h6 {
          font-family: 'Poppins', sans-serif;
          font-weight: 600;
        }

        button {
          cursor: pointer;
          transition: all 0.3s ease;
          font-family: 'Poppins', sans-serif;
          font-weight: 500;
        }

        button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.12);
        }

        button:active:not(:disabled) {
          transform: translateY(0);
        }

        input, textarea {
          transition: all 0.2s ease;
        }

        input:focus, textarea:focus {
          outline: none;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .container-main {
          animation: fadeIn 0.5s ease;
        }

        .error-banner {
          animation: slideInUp 0.4s ease;
        }

        .table-row:hover {
          background-color: rgba(59, 130, 246, 0.02);
        }
      `}</style>

      <div className="container-main" style={styles.header}>
        <div style={styles.headerContent}>
          <div>
            <h1 style={styles.title}>Gestión de Productos</h1>
            <p style={styles.subtitle}>
              API: <code style={styles.code}>{apiBase}</code>
            </p>
          </div>
        </div>
      </div>

      <div style={styles.controlsBar}>
        <div style={styles.tabsContainer}>
          <button
            onClick={() => setTab("todos")}
            style={{
              ...styles.tabButton,
              ...(tab === "todos" ? styles.tabButtonActive : styles.tabButtonInactive),
            }}
          >
            Todos
          </button>
          <button
            onClick={() => setTab("activos")}
            style={{
              ...styles.tabButton,
              ...(tab === "activos" ? styles.tabButtonActive : styles.tabButtonInactive),
            }}
          >
            Activos
          </button>
        </div>

        <div style={styles.actionButtons}>
          <button onClick={cargar} disabled={loading} style={styles.buttonSecondary}>
            {loading ? "⟳ Cargando..." : "↻ Refrescar"}
          </button>
          <button onClick={startCreate} style={styles.buttonPrimary}>
            <Plus size={18} style={{ marginRight: 6 }} /> Nuevo
          </button>
        </div>
      </div>

      {error && (
        <div className="error-banner" style={styles.errorBanner}>
          <div style={styles.errorContent}>
            <span style={styles.errorIcon}>⚠️</span>
            <div>
              <div style={styles.errorTitle}>Error</div>
              <div style={styles.errorMessage}>{error}</div>
            </div>
          </div>
        </div>
      )}

      <div style={styles.contentGrid}>
        {/* LISTA */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>Productos {tab === "activos" ? "(Activos)" : ""}</h2>

          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeaderRow}>
                  <th style={{ ...styles.th, width: "8%" }}>ID</th>
                  <th style={{ ...styles.th, width: "32%" }}>Nombre</th>
                  <th style={{ ...styles.th, width: "15%" }}>Precio</th>
                  <th style={{ ...styles.th, width: "15%" }}>Stock</th>
                  <th style={{ ...styles.th, width: "12%" }}>Estado</th>
                  <th style={{ ...styles.th, width: "18%" }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productos.length === 0 ? (
                  <tr style={styles.emptyRow}>
                    <td colSpan={6} style={styles.emptyCell}>
                      <div style={styles.emptyState}>
                        <div style={styles.emptyIcon}>📦</div>
                        <p>No hay productos para mostrar</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  productos.map((p) => (
                    <tr key={p.id} className="table-row" style={styles.tableRow}>
                      <td style={styles.td}>
                        <code style={styles.idCode}>{p.id}</code>
                      </td>
                      <td style={styles.td}>
                        <div style={styles.productName}>{p.nombre}</div>
                        <div style={styles.productDescription}>
                          {p.descripcion || "Sin descripción"}
                        </div>
                      </td>
                      <td style={styles.td}>
                        <span style={styles.priceBadge}>
                          ${parseFloat(p.precio).toFixed(2)}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <span style={styles.stockBadge}>{p.stockDisponible ?? "—"}</span>
                      </td>
                      <td style={styles.td}>
                        {p.activo ? (
                          <span style={styles.activoBadge}>
                            <Check size={14} style={{ marginRight: 4 }} /> Activo
                          </span>
                        ) : (
                          <span style={styles.inactivoBadge}>
                            <X size={14} style={{ marginRight: 4 }} /> Inactivo
                          </span>
                        )}
                      </td>
                      <td style={styles.td}>
                        <div style={styles.actionGroup}>
                          <button
                            onClick={() => startEdit(p)}
                            title="Editar"
                            style={styles.iconButton}
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => onDelete(p.id)}
                            title="Eliminar"
                            style={styles.iconButtonDanger}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div style={styles.checkSection}>
            <h4 style={styles.checkTitle}>Verificar disponibilidad</h4>
            <div style={styles.checkForm}>
              <input
                value={checkNombre}
                onChange={(e) => setCheckNombre(e.target.value)}
                style={styles.checkInput}
                placeholder="Buscar por nombre..."
              />
              <button onClick={onCheckNombre} style={styles.checkButton}>
                Verificar
              </button>
            </div>

            {checkResult != null && (
              <div
                style={{
                  ...styles.checkResult,
                  ...(checkResult ? styles.checkResultExists : styles.checkResultNotExists),
                }}
              >
                <div style={styles.checkResultContent}>
                  {checkResult ? (
                    <>
                      <Check size={20} style={{ marginRight: 10 }} />
                      <strong>El producto existe</strong>
                    </>
                  ) : (
                    <>
                      <X size={20} style={{ marginRight: 10 }} />
                      <strong>El producto no existe</strong>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* FORM */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>
            {editingId == null ? "Crear nuevo producto" : `Editar producto #${editingId}`}
          </h2>

          <form onSubmit={onSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>
                Nombre <span style={styles.required}>*</span>
              </label>
              <input
                value={form.nombre}
                onChange={(e) => onChangeField("nombre", e.target.value)}
                style={styles.input}
                placeholder="Entre 3 y 100 caracteres"
                maxLength={100}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Descripción</label>
              <textarea
                value={form.descripcion}
                onChange={(e) => onChangeField("descripcion", e.target.value)}
                style={styles.textarea}
                placeholder="Máximo 500 caracteres"
                maxLength={500}
              />
              <div style={styles.charCount}>
                {form.descripcion.length}/500
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                Precio <span style={styles.required}>*</span>
              </label>
              <div style={styles.inputGroup}>
                <span style={styles.inputPrefix}>$</span>
                <input
                  type="number"
                  value={form.precio}
                  onChange={(e) => onChangeField("precio", e.target.value)}
                  style={{ ...styles.input, paddingLeft: 32 }}
                  min="0.01"
                  max="999999.99"
                  step="0.01"
                />
              </div>
              <div style={styles.inputHint}>0.01 - 999,999.99</div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Stock disponible</label>
              <input
                type="number"
                value={form.stockDisponible}
                onChange={(e) => onChangeField("stockDisponible", e.target.value)}
                style={styles.input}
                min="0"
                max="999999"
                step="1"
              />
              <div style={styles.inputHint}>0 - 999,999 unidades</div>
            </div>

            <div style={styles.checkboxGroup}>
              <input
                type="checkbox"
                id="activo-checkbox"
                checked={Boolean(form.activo)}
                onChange={(e) => onChangeField("activo", e.target.checked)}
                style={styles.checkbox}
              />
              <label htmlFor="activo-checkbox" style={styles.checkboxLabel}>
                Producto activo
              </label>
            </div>

            <div style={styles.formActions}>
              <button type="submit" style={styles.buttonSubmit}>
                {editingId == null ? "Crear producto" : "Guardar cambios"}
              </button>
              <button type="button" onClick={startCreate} style={styles.buttonCancel}>
                Cancelar
              </button>
            </div>

            <div style={styles.formHint}>
              <span style={styles.required}>*</span> Campos obligatorios
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
    padding: "20px",
    paddingTop: 0,
  },

  header: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    borderRadius: "0 0 24px 24px",
    padding: "48px 32px",
    marginBottom: "32px",
    boxShadow: "0 12px 32px rgba(0, 0, 0, 0.15)",
  },

  headerContent: {
    maxWidth: "1400px",
    margin: "0 auto",
  },

  title: {
    fontSize: "42px",
    fontWeight: 700,
    color: "#ffffff",
    margin: 0,
    marginBottom: "8px",
    letterSpacing: "-0.5px",
  },

  subtitle: {
    fontSize: "14px",
    color: "rgba(255, 255, 255, 0.85)",
    margin: 0,
  },

  code: {
    background: "rgba(255, 255, 255, 0.2)",
    padding: "2px 8px",
    borderRadius: "4px",
    fontFamily: "monospace",
    fontSize: "12px",
  },

  controlsBar: {
    maxWidth: "1400px",
    margin: "0 auto 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    flexWrap: "wrap",
  },

  tabsContainer: {
    display: "flex",
    gap: "12px",
    background: "#ffffff",
    padding: "8px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
  },

  tabButton: {
    border: "none",
    padding: "10px 20px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 500,
    transition: "all 0.3s ease",
  },

  tabButtonActive: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "#ffffff",
    boxShadow: "0 4px 12px rgba(102, 126, 234, 0.3)",
  },

  tabButtonInactive: {
    background: "transparent",
    color: "#666",
  },

  actionButtons: {
    display: "flex",
    gap: "12px",
  },

  buttonPrimary: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "#ffffff",
    border: "none",
    padding: "10px 20px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 500,
    display: "flex",
    alignItems: "center",
    boxShadow: "0 4px 12px rgba(102, 126, 234, 0.3)",
  },

  buttonSecondary: {
    background: "#ffffff",
    color: "#667eea",
    border: "2px solid #667eea",
    padding: "8px 18px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 500,
  },

  errorBanner: {
    maxWidth: "1400px",
    margin: "0 auto 24px",
    background: "#fee2e2",
    border: "1px solid #fecaca",
    borderRadius: "12px",
    padding: "16px",
  },

  errorContent: {
    display: "flex",
    gap: "12px",
    alignItems: "flex-start",
  },

  errorIcon: {
    fontSize: "20px",
    flexShrink: 0,
  },

  errorTitle: {
    fontSize: "14px",
    fontWeight: 600,
    color: "#991b1b",
    marginBottom: "4px",
  },

  errorMessage: {
    fontSize: "13px",
    color: "#7f1d1d",
  },

  contentGrid: {
    maxWidth: "1400px",
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "1.3fr 1fr",
    gap: "24px",
    alignItems: "start",
  },

  section: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "28px",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.1)",
    animation: "slideInUp 0.5s ease",
  },

  sectionTitle: {
    fontSize: "20px",
    fontWeight: 600,
    color: "#1f2937",
    margin: "0 0 20px 0",
  },

  tableWrapper: {
    marginBottom: "24px",
    maxHeight: "500px",
    overflowY: "auto",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
  },

  tableHeaderRow: {
    background: "#f9fafb",
    borderBottom: "2px solid #e5e7eb",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },

  th: {
    padding: "14px 12px",
    textAlign: "left",
    fontSize: "12px",
    fontWeight: 600,
    color: "#6b7280",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },

  tableRow: {
    borderBottom: "1px solid #e5e7eb",
    transition: "background-color 0.2s ease",
  },

  emptyRow: {
    borderBottom: "1px solid #e5e7eb",
  },

  emptyCell: {
    padding: "40px 20px",
  },

  emptyState: {
    textAlign: "center",
    color: "#9ca3af",
  },

  emptyIcon: {
    fontSize: "48px",
    marginBottom: "12px",
  },

  td: {
    padding: "16px 12px",
    fontSize: "13px",
    color: "#1f2937",
    verticalAlign: "middle",
  },

  idCode: {
    background: "#f3f4f6",
    padding: "4px 8px",
    borderRadius: "6px",
    fontFamily: "monospace",
    fontSize: "11px",
    color: "#6b7280",
  },

  productName: {
    fontWeight: 600,
    color: "#1f2937",
    marginBottom: "4px",
  },

  productDescription: {
    fontSize: "12px",
    color: "#9ca3af",
    fontStyle: "italic",
  },

  priceBadge: {
    background: "#dbeafe",
    color: "#1e40af",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: 600,
  },

  stockBadge: {
    background: "#f0fdf4",
    color: "#166534",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: 600,
  },

  activoBadge: {
    background: "#dcfce7",
    color: "#166534",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: 500,
    display: "flex",
    alignItems: "center",
    width: "fit-content",
  },

  inactivoBadge: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: 500,
    display: "flex",
    alignItems: "center",
    width: "fit-content",
  },

  actionGroup: {
    display: "flex",
    gap: "8px",
  },

  iconButton: {
    background: "#e0e7ff",
    color: "#667eea",
    border: "none",
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },

  iconButtonDanger: {
    background: "#fee2e2",
    color: "#991b1b",
    border: "none",
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },

  checkSection: {
    borderTop: "1px solid #e5e7eb",
    paddingTop: "20px",
  },

  checkTitle: {
    fontSize: "14px",
    fontWeight: 600,
    color: "#1f2937",
    margin: "0 0 12px 0",
  },

  checkForm: {
    display: "flex",
    gap: "8px",
    marginBottom: "12px",
  },

  checkInput: {
    flex: 1,
    padding: "10px 14px",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    fontSize: "13px",
    background: "#f9fafb",
  },

  checkButton: {
    background: "#667eea",
    color: "#ffffff",
    border: "none",
    padding: "10px 16px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: 500,
  },

  checkResult: {
    borderRadius: "8px",
    padding: "12px 16px",
    marginTop: "12px",
  },

  checkResultExists: {
    background: "#dcfce7",
    border: "1px solid #86efac",
    color: "#166534",
  },

  checkResultNotExists: {
    background: "#fee2e2",
    border: "1px solid #fecaca",
    color: "#991b1b",
  },

  checkResultContent: {
    display: "flex",
    alignItems: "center",
    fontSize: "13px",
    fontWeight: 600,
  },

  form: {
    display: "grid",
    gap: "20px",
  },

  formGroup: {
    display: "grid",
    gap: "8px",
  },

  label: {
    fontSize: "13px",
    fontWeight: 600,
    color: "#1f2937",
  },

  required: {
    color: "#ef4444",
    marginLeft: "2px",
  },

  input: {
    padding: "10px 14px",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    fontSize: "13px",
    background: "#f9fafb",
    color: "#1f2937",
  },

  textarea: {
    padding: "10px 14px",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    fontSize: "13px",
    background: "#f9fafb",
    color: "#1f2937",
    fontFamily: "Raleway, sans-serif",
    minHeight: "100px",
    resize: "vertical",
  },

  charCount: {
    fontSize: "12px",
    color: "#9ca3af",
    textAlign: "right",
  },

  inputGroup: {
    position: "relative",
  },

  inputPrefix: {
    position: "absolute",
    left: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    fontSize: "13px",
    color: "#6b7280",
    fontWeight: 600,
  },

  inputHint: {
    fontSize: "12px",
    color: "#9ca3af",
  },

  checkboxGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "12px",
    background: "#f9fafb",
    borderRadius: "8px",
  },

  checkbox: {
    width: "18px",
    height: "18px",
    cursor: "pointer",
    accentColor: "#667eea",
  },

  checkboxLabel: {
    fontSize: "13px",
    fontWeight: 500,
    color: "#1f2937",
    cursor: "pointer",
  },

  formActions: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
    marginTop: "8px",
  },

  buttonSubmit: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "#ffffff",
    border: "none",
    padding: "12px 24px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600,
    boxShadow: "0 4px 12px rgba(102, 126, 234, 0.3)",
  },

  buttonCancel: {
    background: "#e5e7eb",
    color: "#4b5563",
    border: "none",
    padding: "12px 24px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600,
  },

  formHint: {
    fontSize: "12px",
    color: "#9ca3af",
    textAlign: "center",
  },
};