// CÓMO LEER ESTE ARCHIVO
// [ARRANQUE] = se ejecuta una sola vez, al escribir "npm run dev".
// [VISITA]   = se ejecuta cada vez que alguien hace una petición.
// Node ignora todo lo que va después de //

// [ARRANQUE] Trae createServer, la herramienta para crear servidores.
// "node:http" ya viene incluido en Node: no se instala.
import { createServer } from 'node:http';

// [ARRANQUE] Los datos. [ ] es una lista (array) y cada { } es un gasto (objeto).
// Viven en la memoria: al reiniciar, la lista vuelve a ser esta.
const gastos = [
  // centavos: 4500 son 45.00. Con enteros, las sumas son exactas.
  { id: 1, descripcion: 'Café', centavos: 4500, categoria: 'comida', fecha: '2026-12-28' },
  { id: 2, descripcion: 'Autobús', centavos: 1500, categoria: 'transporte', fecha: '2026-12-29' },
];

// [ARRANQUE] Aquí la función solo se define. Se ejecuta cuando alguien la llama.
//   respuesta: el objeto para contestar al navegador
//   estado:    el código HTTP (200 = bien, 404 = no encontrado)
//   datos:     lo que queremos enviar
function responderJson(respuesta, estado, datos) {
  // [VISITA] Escribe el estado y avisa de que el contenido es JSON.
  respuesta.writeHead(estado, { 'Content-Type': 'application/json' });

  // [VISITA] stringify convierte los datos en texto; end lo envía y termina.
  respuesta.end(JSON.stringify(datos));
}

// [ARRANQUE] Crea el servidor y le entrega una función: (…) => { … }
// Node la guarda y la ejecuta en cada visita. Eso es un "callback".
const servidor = createServer((peticion, respuesta) => {
  // [VISITA] ¿Piden datos (GET) Y (&&) la dirección es /gastos?
  // === compara. Un solo = guardaría un valor.
  if (peticion.method === 'GET' && peticion.url === '/gastos') {
    // Sí: envía la lista con estado 200.
    responderJson(respuesta, 200, gastos);

    // Sale de la función. Sin esto, seguiría hasta el 404 y respondería dos veces.
    return;
  }

  // [VISITA] Solo se llega aquí si el if no se cumplió.
  responderJson(respuesta, 404, { error: 'Ruta no encontrada' });
});

// [ARRANQUE] Empieza a escuchar en el puerto 3000.
// Desde aquí Node queda esperando visitas: es el "event loop".
servidor.listen(3000, () => {
  // Se ejecuta una vez, cuando el servidor ya está listo.
  console.log('Servidor listo en http://localhost:3000/gastos');
});
