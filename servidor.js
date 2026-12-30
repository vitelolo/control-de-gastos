import { createServer } from 'node:http';

const gastos = [
  { id: 1, descripcion: 'Café', centavos: 4500, categoria: 'comida', fecha: '2026-12-28' },
  { id: 2, descripcion: 'Autobús', centavos: 1500, categoria: 'transporte', fecha: '2026-12-29' },
];

function responderJson(respuesta, estado, datos) {
  respuesta.writeHead(estado, { 'Content-Type': 'application/json' });
  respuesta.end(JSON.stringify(datos));
}

const servidor = createServer((peticion, respuesta) => {
  if (peticion.method === 'GET' && peticion.url === '/gastos') {
    responderJson(respuesta, 200, gastos);
    return;
  }

  responderJson(respuesta, 404, { error: 'Ruta no encontrada' });
});

servidor.listen(3000, () => {
  console.log('Servidor listo en http://localhost:3000/gastos');
});
