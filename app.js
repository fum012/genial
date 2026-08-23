// Punto de entrada para Plesk / Phusion Passenger (Node 16+).
// Plesk ejecuta este archivo como "Application Startup File".
// Arranca el backend Express, que sirve la API y el frontend compilado (backend/public).
require('./backend/src/index.js');
