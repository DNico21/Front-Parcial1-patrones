# 🛒 Frontend – Gestión de Productos

Aplicación frontend desarrollada con **React + Vite** que permite gestionar productos a través de una interfaz web. Consume una API REST y ofrece operaciones completas de CRUD sobre productos.

---

## 📁 Estructura del Proyecto

```
frontend-parcial1/
├── public/
│   └── vite.svg
├── src/
│   ├── api/
│   │   ├── http.js          # Cliente HTTP base reutilizable
│   │   └── productos.js     # Métodos para cada endpoint de productos
│   ├── assets/
│   ├── App.jsx              # Componente principal (UI + lógica de vista)
│   ├── App.css
│   ├── index.css
│   └── main.jsx             # Punto de entrada React
├── .env                     # Variables de entorno locales
├── Dockerfile
├── index.html
├── package.json
└── vite.config.js
```

---

## ⚙️ Stack Tecnológico

| Tecnología | Versión | Uso |
|---|---|---|
| [React](https://react.dev/) | `^19.2.0` | UI basada en componentes con hooks |
| [Vite](https://vitejs.dev/) | `^7.3.1` | Dev server, proxy, HMR y build optimizado |
| [lucide-react](https://lucide.dev/) | `^0.576.0` | Íconos (`Trash2`, `Edit2`, `Plus`, `Check`, `X`) |
| JavaScript / JSX | — | Lenguaje principal |
| Node.js 20 | `20-alpine` | Entorno de ejecución (build Docker) |

---

## 🚀 Instalación y Desarrollo Local

### Prerequisitos

- Node.js `>= 20`
- npm

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd frontend-parcial1
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crear un archivo `.env` en la raíz:

```env
VITE_API_BASE=/api
```

> El valor `/api` funciona en todos los entornos: en desarrollo el proxy de Vite lo redirige a `localhost:8080`, y en Kubernetes el Ingress se encarga de enrutar `/api` al backend.

### 4. Correr el servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en: [http://localhost:5173](http://localhost:5173)

### Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo con HMR |
| `npm run build` | Genera la build de producción en `dist/` |
| `npm run preview` | Sirve localmente la build de producción |
| `npm run lint` | Ejecuta ESLint sobre el proyecto |

---

## 🔀 Proxy de Desarrollo

`vite.config.js` configura un proxy que redirige automáticamente las llamadas a `/api` hacia el backend durante el desarrollo, evitando problemas de CORS:

```js
server: {
  proxy: {
    "/api": { target: "http://localhost:8080", changeOrigin: true },
  },
}
```

Esto significa que en desarrollo **no es necesario definir `VITE_API_BASE`** — las peticiones a `/api/productos` se reenvían automáticamente a `http://localhost:8080/api/productos`.

---

## 🔌 Capa de API

### `src/api/http.js` – Cliente HTTP base

Función genérica que centraliza todas las llamadas HTTP. Maneja automáticamente:

- Headers `Content-Type: application/json`
- Parseo de respuesta (JSON o texto plano según `Content-Type`)
- Lanzamiento de errores descriptivos con el mensaje del backend cuando la respuesta no es exitosa

```js
const API_BASE = import.meta.env.VITE_API_BASE || "/api";

export async function http(path, options = {}) { ... }
```

### `src/api/productos.js` – Endpoints de productos

Objeto `productosAPI` con un método por cada operación disponible:

| Método | HTTP | Endpoint |
|---|---|---|
| `listar()` | `GET` | `/productos` |
| `listarActivos()` | `GET` | `/productos/activos` |
| `obtenerPorId(id)` | `GET` | `/productos/:id` |
| `crear(payload)` | `POST` | `/productos` |
| `actualizar(id, payload)` | `PUT` | `/productos/:id` |
| `eliminar(id)` | `DELETE` | `/productos/:id` |
| `existePorNombre(nombre)` | `GET` | `/productos/existe/:nombre` |

---

## 🖥️ Funcionalidades de la Interfaz

`App.jsx` es el componente principal e implementa toda la UI. Incluye:

**Listado de productos**
- Vista con tabs: **Todos** / **Activos**
- Tabla con columnas: ID, Nombre, Descripción, Precio, Stock, Estado, Acciones
- Botón de refresco manual

**Formulario de creación y edición**
- Campos: nombre, descripción, precio, stock disponible, estado (activo/inactivo)
- Validación local antes de enviar al backend:
  - Nombre: obligatorio, entre 3 y 100 caracteres
  - Descripción: máximo 500 caracteres
  - Precio: obligatorio, entre `0.01` y `999,999.99`
  - Stock: entero no negativo, máximo `999,999`
- El mismo formulario sirve para crear (sin `editingId`) y editar (con `editingId`)

**Eliminación**
- Confirmación con `confirm()` antes de ejecutar el `DELETE`

**Verificación de nombre**
- Campo de búsqueda que consulta si un nombre ya existe en el sistema vía `existePorNombre()`

**Manejo de estados**
- `loading`: muestra indicador mientras se carga
- `error`: banner animado con el mensaje de error proveniente del backend o de la validación local

---

## 🧩 Modelo de Datos – Producto

```json
{
  "id": 1,
  "nombre": "Producto ejemplo",
  "descripcion": "Descripción opcional",
  "precio": 29.99,
  "stockDisponible": 100,
  "activo": true
}
```

---

## 🐳 Docker

El `Dockerfile` usa un **multi-stage build**:

1. **Stage `build`** — usa `node:20-alpine`, instala dependencias con `npm ci` y genera la carpeta `dist/` con `npm run build`
2. **Stage `serve`** — copia el `dist/` en una imagen `nginx:alpine` lista para producción, exponiendo el puerto `80`

```bash
# Construir imagen
docker build -t frontend-parcial1 .

# Correr contenedor
docker run -p 80:80 frontend-parcial1

# Etiquetar imagen para el registry
docker tag frontend-parcial1 nicou21/frontend-parcial1:dev

# Subir imagen al registry
docker push nicou21/frontend-parcial1:dev
```


---
## 👥 Equipo
| Nombre |
|---|
| Samuel Esteban Lopes Huertas |
| Samuel Acero Garcia |
| Deivid Nicolás Urrea Lara|
