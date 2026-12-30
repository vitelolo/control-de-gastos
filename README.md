# Control de gastos

API para registrar gastos personales, hecha con Node.js y sin dependencias externas.

Es un proyecto de aprendizaje que crece paso a paso.

## Cómo ejecutarlo

Necesitas Node.js 22.12 o más nuevo.

```
npm run dev
```

El servidor queda en http://localhost:3000

## Rutas

| Método | Ruta | Qué devuelve |
| --- | --- | --- |
| GET | `/gastos` | La lista de gastos |

Cualquier otra ruta responde con un error 404.

Ejemplo de un gasto:

```json
{
  "id": 1,
  "descripcion": "Café",
  "centavos": 4500,
  "categoria": "comida",
  "fecha": "2026-12-28"
}
```

## Decisiones

- El dinero se guarda en centavos enteros para evitar los errores de redondeo de los decimales.
- Por ahora los datos son de ejemplo y viven en la memoria del servidor.

## Próximos pasos

- [ ] Agregar gastos con `POST /gastos`
- [ ] Validar los datos recibidos
- [ ] Guardar los gastos en un archivo
- [ ] Filtrar por fecha y categoría
- [ ] Presupuestos por categoría
