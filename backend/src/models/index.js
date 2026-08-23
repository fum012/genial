const sequelize = require('../config/database');
const Category = require('./Category');
const Product = require('./Product');
const AdminUser = require('./AdminUser');
const ContactMessage = require('./ContactMessage');
const Setting = require('./Setting');
const SitePage = require('./SitePage');

// Relaciones
// Categorías jerárquicas (auto-referencia padre/hijos)
Category.hasMany(Category, { foreignKey: 'parent_id', as: 'children', onDelete: 'CASCADE' });
Category.belongsTo(Category, { foreignKey: 'parent_id', as: 'parent' });

// Productos pertenecen a una categoría
Category.hasMany(Product, { foreignKey: 'category_id', as: 'products', onDelete: 'CASCADE' });
Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

module.exports = {
  sequelize,
  Category,
  Product,
  AdminUser,
  ContactMessage,
  Setting,
  SitePage,
};
