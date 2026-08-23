const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Ajustes del sitio como documentos JSON por clave (home, site, email).
const Setting = sequelize.define(
  'Setting',
  {
    name: { type: DataTypes.STRING(80), primaryKey: true },
    data: {
      type: DataTypes.JSON,
      allowNull: true,
      // MariaDB devuelve JSON como texto; lo parseamos siempre.
      get() {
        const v = this.getDataValue('data');
        if (v == null) return {};
        if (typeof v === 'string') { try { return JSON.parse(v); } catch { return {}; } }
        return v;
      },
    },
  },
  { tableName: 'settings', timestamps: true }
);

module.exports = Setting;
