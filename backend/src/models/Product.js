const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Product = sequelize.define(
  'Product',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    category_id: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING(200), allowNull: false },
    slug: { type: DataTypes.STRING(230), allowNull: false, unique: true },
    brand: { type: DataTypes.STRING(100), allowNull: true },
    sku: { type: DataTypes.STRING(80), allowNull: true },
    short_desc: { type: DataTypes.STRING(400), allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    specs: {
      type: DataTypes.JSON,
      allowNull: true,
      // MariaDB devuelve JSON como texto; lo parseamos siempre.
      get() {
        const v = this.getDataValue('specs');
        if (v == null) return {};
        if (typeof v === 'string') { try { return JSON.parse(v); } catch { return {}; } }
        return v;
      },
    },
    images: {
      type: DataTypes.JSON,
      allowNull: true,
      get() {
        const v = this.getDataValue('images');
        if (v == null) return [];
        if (typeof v === 'string') { try { return JSON.parse(v); } catch { return []; } }
        return v;
      },
    },
    meta_title: { type: DataTypes.STRING(255), allowNull: true },
    meta_description: { type: DataTypes.STRING(320), allowNull: true },
    meta_keywords: { type: DataTypes.STRING(255), allowNull: true },
    video_url: { type: DataTypes.STRING(500), allowNull: true },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    old_price: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    is_featured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'products', timestamps: true }
);

module.exports = Product;
