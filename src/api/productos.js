import { http } from "./http";

export const productosAPI = {
  listar: () => http("/productos"),
  listarActivos: () => http("/productos/activos"),
  obtenerPorId: (id) => http(`/productos/${id}`),
  crear: (payload) =>
    http("/productos", { method: "POST", body: JSON.stringify(payload) }),
  actualizar: (id, payload) =>
    http(`/productos/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  eliminar: (id) => http(`/productos/${id}`, { method: "DELETE" }),
  existePorNombre: (nombre) => http(`/productos/existe/${encodeURIComponent(nombre)}`),
};