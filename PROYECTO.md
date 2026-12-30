# Control de gastos: guía del proyecto

Lee este archivo al empezar cualquier conversación nueva. Contiene qué es la app, cómo se construye y en qué punto vamos.

## Dónde vamos

**Etapa actual: 1. Primeras rutas**

- [x] `GET /gastos` devuelve la lista
- [ ] Reto: explicar qué partes `[VISITA]` se ejecutan al abrir `/hola`
- [ ] Reto: escribir `GET /gastos/total`, que responde `{"centavos":6000}`

Lo que ya existe es solo `servidor.js`, con dos gastos de ejemplo en memoria. **Todo lo demás de esta guía es el plan, no código hecho.**

## La app

Una persona registra sus gastos, los organiza por categoría, define un presupuesto mensual y ve cuánto le queda.

1. Agregar, ver, editar y borrar gastos
2. Filtrar por mes y categoría
3. Definir un presupuesto por categoría y mes
4. Ver un reporte: gastado, presupuesto y restante

Es un proyecto de aprendizaje y portafolio. Se ejecuta en la computadora de cada quien y no se despliega en ningún sitio. Por ahora no tiene usuarios ni inicio de sesión: **no debe exponerse a internet**.

## Cómo trabajamos

- Todo en español, y un concepto a la vez.
- Los comandos y el código se construyen juntos. El asistente explica, la estudiante escribe y el asistente revisa. No da la solución completa salvo que se la pidan.
- Cada línea nueva se explica palabra por palabra, con comentarios dentro del código.
- En el servidor, `[ARRANQUE]` marca lo que se ejecuta una vez y `[VISITA]` lo que se ejecuta en cada petición.
- Cada comando se explica antes de ejecutarlo. La terminal es Git Bash en Windows y el editor es VS Code.
- Cada paso termina con un reto corto.
- Una herramienta nueva se agrega cuando ya se entiende el problema que resuelve.
- El asistente se encarga de los commits y de subirlos, y avisa antes. El repositorio es público: nada de claves ni correos personales.

## Arquitectura

```mermaid
flowchart LR
  N[Navegador] --> F[Frontend: React]
  F -->|JSON por HTTP| A[Backend: Node y Express]
  A --> M[(MongoDB)]
  C[Compass] -.->|solo para mirar los datos| M
```

### Tecnologías

| Parte | Elección | Por qué |
| --- | --- | --- |
| Backend | Node 26 LTS, primero con `node:http` y después con Express 5 | Ver qué hace Node solo ayuda a entender qué aporta Express |
| Base de datos | MongoDB 9 con el driver oficial `mongodb` | Se ven las consultas reales, sin una capa encima |
| Frontend | React 19 con Vite 8 | Arranque rápido y poca configuración |
| Pruebas | `node:test` en el backend, Vitest y Testing Library en el frontend | `node:test` ya viene con Node |
| Contenedores | Docker Compose | Levanta todo con un comando |
| CI/CD | GitHub Actions y GitHub Container Registry | Sin costo para este repositorio público |

Versiones revisadas el 2026-12-30. El driver `mongodb` 8 exige Node 22.24 o más nuevo: compruébalo con `node -v`.

### Carpetas al terminar

```
control-de-gastos/
├── backend/
│   ├── src/
│   │   ├── rutas/          qué dirección llama a qué función
│   │   ├── controladores/  leen la petición y arman la respuesta
│   │   ├── servicios/      las reglas de la app
│   │   ├── repositorios/   lo único que habla con la base de datos
│   │   ├── app.js          arma Express, sin escuchar
│   │   └── servidor.js     conecta la base de datos y escucha
│   ├── pruebas/
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/            las llamadas al backend
│   │   ├── componentes/
│   │   ├── paginas/
│   │   └── main.jsx
│   └── Dockerfile
├── .github/workflows/
├── compose.yaml
└── PROYECTO.md
```

Hoy todo está en la raíz. El backend se divide en módulos en la etapa 3 y pasa a `backend/` al empezar React, en la etapa 8.

## Datos

Tres colecciones. El dinero siempre va en **centavos enteros**, para que las sumas sean exactas.

| Colección | Campos | Reglas |
| --- | --- | --- |
| `gastos` | `descripcion`, `centavos`, `categoria`, `fecha` | Descripción no vacía, centavos enteros mayores que 0, categoría existente, fecha `AAAA-MM-DD` válida |
| `categorias` | `nombre` | Único, en minúsculas |
| `presupuestos` | `categoria`, `mes`, `centavos` | Mes `AAAA-MM`. Uno solo por categoría y mes |

MongoDB crea un `_id` en cada documento. La API lo entrega como `id`, en texto. Mientras los datos estén en memoria, `id` es un número.

## Backend: la API

Las rutas empiezan sin prefijo. Al pasar a Express, en la etapa 4, todas quedan bajo `/api`.

| Método | Ruta | Qué hace | Éxito |
| --- | --- | --- | --- |
| GET | `/gastos?mes=2026-12&categoria=comida` | Lista, con filtros opcionales | 200 |
| GET | `/gastos/total` | Suma de los gastos | 200 |
| POST | `/gastos` | Agrega un gasto | 201 |
| PUT | `/gastos/:id` | Reemplaza un gasto | 200 |
| DELETE | `/gastos/:id` | Borra un gasto | 204 |
| GET, POST | `/categorias` | Lista o agrega categorías | 200, 201 |
| GET | `/presupuestos?mes=2026-12` | Presupuestos del mes | 200 |
| PUT | `/presupuestos` | Crea o cambia el de una categoría y mes | 200 |
| GET | `/reportes/2026-12` | Gastado, presupuesto y restante por categoría | 200 |

Errores: `400` si los datos no son válidos, `404` si no existe y `500` si falla el servidor. Siempre con la forma `{ "error": "mensaje" }`.

**Patrones que se estudian aquí:** capas, repositorio (cambiar la memoria por MongoDB sin tocar las reglas), inyección de dependencias (entregarle el repositorio al servicio) y middleware.

## Frontend: React

| Página | Qué muestra |
| --- | --- |
| Gastos | Formulario, filtros, lista y total |
| Presupuestos | Presupuesto de cada categoría en el mes |
| Reporte | Gastado frente a presupuesto, con aviso si se pasó |

Componentes iniciales: `FormularioGasto`, `ListaGastos`, `FilaGasto`, `Filtros` y `BarraPresupuesto`.

Orden de conceptos:

1. Componentes, JSX y props, con datos falsos
2. Listas y `key`
3. Estado con `useState`
4. Formularios controlados
5. `fetch` y `useEffect`: cargando, error y datos
6. Subir el estado y separar componentes
7. Hooks propios, como `useGastos`
8. Varias páginas con React Router

En desarrollo, Vite reenvía `/api` al backend (`server.proxy`), y así se evitan problemas de CORS. Los centavos se convierten a una cantidad legible solo al mostrarlos.

## Base de datos: MongoDB y Compass

**Compass no es la base de datos.** Es la ventana para verla. Hace falta un servidor de MongoDB, y aquí corre en Docker con la imagen `mongo:9.0`.

- Dirección para Compass y para el backend fuera de Docker: `mongodb://localhost:27017`
- Dirección para el backend dentro de Docker: `mongodb://mongo:27017`, porque ahí `localhost` es el propio contenedor
- La dirección se lee de la variable de entorno `MONGODB_URL`, en un archivo `.env` que no se sube. `.env.example` sí se sube, sin claves.
- El puerto se publica solo para esta computadora: `127.0.0.1:27017:27017`
- Los datos viven en un volumen, para que no se pierdan al borrar el contenedor.
- Si el puerto 27017 está ocupado, puede haber otro MongoDB instalado en Windows.

## Contenedores

`compose.yaml` levanta tres servicios:

| Servicio | Qué contiene | Puerto |
| --- | --- | --- |
| `mongo` | La base de datos y su volumen | 27017 |
| `backend` | La API | 3000 |
| `frontend` | React ya construido, servido por Nginx, que reenvía `/api` al backend | 8080 |

En la etapa 6 solo se usa `mongo`. Los otros dos se agregan en la etapa 9.

En Windows se necesita Docker Desktop con WSL 2. Es gratuito para uso personal.

## CI/CD con GitHub Actions

**CI, integración continua:** en cada subida y cada pull request, GitHub instala las dependencias con `npm ci`, ejecuta las pruebas y construye el frontend. Si algo falla, avisa.

**CD, entrega continua:** cuando `main` pasa todo, construye las imágenes de Docker y las publica en GitHub Container Registry. Llega hasta ahí: no hay despliegue. Cualquiera puede descargar las imágenes y levantar la app.

- Flujos: `.github/workflows/ci.yml` y `.github/workflows/publicar.yml`
- Para publicar se usa el `GITHUB_TOKEN` que da GitHub, con permiso `packages: write`. No hay que crear claves.
- Después de publicar una imagen por primera vez, comprobar que el paquete sea público.
- Costo: los runners estándar son [gratuitos en repositorios públicos](https://docs.github.com/en/billing/concepts/product-billing/github-actions), y los [paquetes públicos también](https://docs.github.com/en/billing/concepts/product-billing/github-packages).

## Etapas

Cada etapa deja la app funcionando.

1. **Primeras rutas.** Arrays, objetos, funciones y bucles. *Lista:* `/gastos/total` responde la suma.
2. **Agregar gastos.** `POST`, cuerpo de la petición, asincronía y validación. *Lista:* un gasto inválido recibe un 400 claro.
3. **Ordenar el código.** Módulos, capas, editar y borrar. *Lista:* cada archivo tiene una sola responsabilidad.
4. **Express.** Rutas, middleware y errores. *Lista:* la API hace lo mismo con menos código, bajo `/api`.
5. **Pruebas y CI.** `node:test` y el primer flujo de GitHub Actions. *Lista:* GitHub marca en verde cada subida.
6. **MongoDB.** Docker solo para la base de datos, Compass, consultas e índices. *Lista:* los gastos siguen ahí tras reiniciar.
7. **Presupuestos y reportes.** Filtros y agregaciones. *Lista:* el reporte del mes cuadra con los gastos.
8. **React.** Los ocho conceptos de la sección Frontend. *Lista:* la app se usa completa desde el navegador.
9. **Contenedores.** Dockerfile de cada parte y Compose. *Lista:* `docker compose up` levanta todo.
10. **CD.** Publicar las imágenes. *Lista:* la app se levanta con las imágenes publicadas.

## Cómo mantener esta guía

Al terminar cada sesión, el asistente:

1. Actualiza **Dónde vamos**: etapa, retos hechos y siguiente reto.
2. Corrige lo que haya cambiado respecto al plan y anota el motivo abajo.
3. Actualiza el `README.md` si cambió la forma de ejecutar la app o sus rutas.

### Decisiones

| Fecha | Decisión | Motivo |
| --- | --- | --- |
| 2026-12-30 | Dinero en centavos enteros | Evitar errores de redondeo |
| 2026-12-30 | MongoDB en Docker | Compass solo es la interfaz, y Docker se usará de todos modos |
| 2026-12-30 | Sin despliegue | Es un proyecto local de aprendizaje y portafolio |
