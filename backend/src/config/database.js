const path = require('path');
const { Sequelize } = require('sequelize');
// Carga backend/.env de forma fiable, sin depender del directorio de ejecución.
// (Las variables ya presentes en el entorno —p.ej. de Plesk— tienen prioridad.)
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const sequelize = new Sequelize(
  process.env.DB_NAME || 'genial_solutions',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    dialect: 'mysql',
    logging: false,
    define: {
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci',
      underscored: true,
    },
    dialectOptions: {
      connectTimeout: 10000,
    },
  }
);

module.exports = sequelize;
