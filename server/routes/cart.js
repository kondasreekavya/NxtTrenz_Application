const express = require('express');
const { CartItem, Product } = require('../models');
const { authenticateToken, requireUser } = require('../middleware/auth');
const { validateCartItem } = require('../middleware/validation');

const router = express.Router();

// Get user's cart
router.get('/', authenticateToken, requireUser, async (req, res) => {
  try {
    const userId = req.user.id;

    const cartItems = await CartItem.findAll({
      where: { userId },
      include: [
        {
          model: Product,
          as: 'product',
          where: { isActive: true },
          required: true
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    const cartData = cartItems.map(item => ({
      id: item.id,
      quantity: item.quantity,
      product: {
        id: item.product.id,
        title: item.product.title,
        brand: item.product.brand,
        price: item.product.price,
        image_url: item.product.imageUrl,
        rating: item.product.rating,
        stock: item.product.stock
      },
      total_price: parseFloat(item.product.price) * item.quantity
    }));

    const totalAmount = cartData.reduce((sum, item) => sum + item.total_price, 0);
    const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);

    res.json({
      cart_items: cartData,
      total_amount: totalAmount,
      total_items: totalItems
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ message: 'Failed to fetch cart' });
  }
});

// Add item to cart
router.post('/add', authenticateToken, requireUser, validateCartItem, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const userId = req.user.id;

    // Check if product exists and is active
    const product = await Product.findByPk(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check stock availability
    if (product.stock < quantity) {
      return res.status(400).json({ 
        message: `Only ${product.stock} items available in stock` 
      });
    }

    // Check if item already exists in cart
    const existingItem = await CartItem.findOne({
      where: { userId, productId }
    });

    if (existingItem) {
      // Update quantity
      const newQuantity = existingItem.quantity + quantity;
      
      if (product.stock < newQuantity) {
        return res.status(400).json({ 
          message: `Only ${product.stock} items available in stock` 
        });
      }

      await existingItem.update({ quantity: newQuantity });

      res.json({
        message: 'Cart item updated successfully',
        cart_item: {
          id: existingItem.id,
          quantity: newQuantity,
          product: {
            id: product.id,
            title: product.title,
            brand: product.brand,
            price: product.price,
            image_url: product.imageUrl,
            rating: product.rating
          }
        }
      });
    } else {
      // Create new cart item
      const cartItem = await CartItem.create({
        userId,
        productId,
        quantity
      });

      res.status(201).json({
        message: 'Item added to cart successfully',
        cart_item: {
          id: cartItem.id,
          quantity: cartItem.quantity,
          product: {
            id: product.id,
            title: product.title,
            brand: product.brand,
            price: product.price,
            image_url: product.imageUrl,
            rating: product.rating
          }
        }
      });
    }
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ message: 'Failed to add item to cart' });
  }
});

// Update cart item quantity
router.put('/:id', authenticateToken, requireUser, async (req, res) => {
  try {
    const cartItemId = req.params.id;
    const { quantity } = req.body;
    const userId = req.user.id;

    if (!quantity || quantity < 1 || quantity > 10) {
      return res.status(400).json({ 
        message: 'Quantity must be between 1 and 10' 
      });
    }

    const cartItem = await CartItem.findByPk(cartItemId, {
      include: ['product']
    });

    if (!cartItem || cartItem.userId !== userId) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    // Check stock availability
    if (cartItem.product.stock < quantity) {
      return res.status(400).json({ 
        message: `Only ${cartItem.product.stock} items available in stock` 
      });
    }

    await cartItem.update({ quantity });

    res.json({
      message: 'Cart item updated successfully',
      cart_item: {
        id: cartItem.id,
        quantity: cartItem.quantity,
        product: {
          id: cartItem.product.id,
          title: cartItem.product.title,
          brand: cartItem.product.brand,
          price: cartItem.product.price,
          image_url: cartItem.product.imageUrl,
          rating: cartItem.product.rating
        }
      }
    });
  } catch (error) {
    console.error('Update cart item error:', error);
    res.status(500).json({ message: 'Failed to update cart item' });
  }
});

// Remove item from cart
router.delete('/:id', authenticateToken, requireUser, async (req, res) => {
  try {
    const cartItemId = req.params.id;
    const userId = req.user.id;

    const cartItem = await CartItem.findByPk(cartItemId);

    if (!cartItem || cartItem.userId !== userId) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    await cartItem.destroy();

    res.json({ message: 'Item removed from cart successfully' });
  } catch (error) {
    console.error('Remove cart item error:', error);
    res.status(500).json({ message: 'Failed to remove cart item' });
  }
});

// Clear entire cart
router.delete('/', authenticateToken, requireUser, async (req, res) => {
  try {
    const userId = req.user.id;

    await CartItem.destroy({
      where: { userId }
    });

    res.json({ message: 'Cart cleared successfully' });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ message: 'Failed to clear cart' });
  }
});

// Get cart count
router.get('/count', authenticateToken, requireUser, async (req, res) => {
  try {
    const userId = req.user.id;

    const count = await CartItem.count({
      where: { userId },
      include: [
        {
          model: Product,
          as: 'product',
          where: { isActive: true },
          required: true
        }
      ]
    });

    res.json({ count });
  } catch (error) {
    console.error('Get cart count error:', error);
    res.status(500).json({ message: 'Failed to get cart count' });
  }
});

module.exports = router;


