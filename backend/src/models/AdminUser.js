const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');

const AdminUser = sequelize.define(
  'AdminUser',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(120), allowNull: true },
    email: { type: DataTypes.STRING(180), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(255), allowNull: false },
  },
  {
    tableName: 'admin_users',
    timestamps: true,
    hooks: {
      beforeCreate: async (u) => {
        u.password = await bcrypt.hash(u.password, 10);
      },
      beforeUpdate: async (u) => {
        if (u.changed('password')) u.password = await bcrypt.hash(u.password, 10);
      },
    },
  }
);

AdminUser.prototype.validatePassword = function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = AdminUser;
