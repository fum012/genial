const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SitePage = sequelize.define(
  'SitePage',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    slug: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    title: { type: DataTypes.STRING(200), allowNull: false },
    body: { type: DataTypes.TEXT('medium'), allowNull: true },
  },
  { tableName: 'site_pages', timestamps: true }
);

module.exports = SitePage;
