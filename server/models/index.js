const User = require('./User');
const Product = require('./Product');
const Review = require('./Review');
const CartItem = require('./CartItem');
const Order = require('./Order');
const OrderItem = require('./OrderItem');

// Define associations

// User associations
User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
User.hasMany(Review, { foreignKey: 'userId', as: 'reviews' });
User.hasMany(CartItem, { foreignKey: 'userId', as: 'cartItems' });

// Product associations
Product.hasMany(Review, { foreignKey: 'productId', as: 'reviews' });
Product.hasMany(CartItem, { foreignKey: 'productId', as: 'cartItems' });
Product.belongsToMany(Order, { 
  through: OrderItem, 
  foreignKey: 'productId', 
  otherKey: 'orderId',
  as: 'orders'
});

// Review associations
Review.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Review.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

// CartItem associations
CartItem.belongsTo(User, { foreignKey: 'userId', as: 'user' });
CartItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

// Order associations
Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Order.belongsToMany(Product, { 
  through: OrderItem, 
  foreignKey: 'orderId', 
  otherKey: 'productId',
  as: 'products'
});
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'orderItems' });

// OrderItem associations
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

module.exports = {
  User,
  Product,
  Review,
  CartItem,
  Order,
  OrderItem
};


