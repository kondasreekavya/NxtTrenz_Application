const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { Op } = require('sequelize');
const { Product, Review } = require('../models');
const { authenticateToken, requireAdmin, requireUser } = require('../middleware/auth');
const { validateProduct } = require('../middleware/validation');

const router = express.Router();

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Get all products with filtering and pagination
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      search,
      sort_by = 'id',
      order = 'ASC',
      rating,
      prime_deal
    } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = { isActive: true };

    // Apply filters
    if (category) {
      whereClause.category = category;
    }
    if (rating) {
      whereClause.rating = { [Op.gte]: parseFloat(rating) };
    }
    if (prime_deal === 'true') {
      whereClause.prime_deal = true;
    }
    if (search) {
      whereClause.title = { [Op.like]: `%${search}%` };
    }

    // Validate sort options
    const allowedSortFields = ['id', 'title', 'price', 'rating', 'createdAt'];
    const sortField = allowedSortFields.includes(sort_by) ? sort_by : 'id';
    const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const { count, rows: products } = await Product.findAndCountAll({
      where: whereClause,
      order: [[sortField, sortOrder]],
      limit: parseInt(limit),
      offset: parseInt(offset),
      include: [
        {
          model: Review,
          as: 'reviews',
          attributes: ['rating'],
          required: false
        }
      ]
    });

    // Calculate average rating for each product
    const productsWithRating = products.map(product => {
      const productData = product.toJSON();
      if (productData.reviews && productData.reviews.length > 0) {
        const avgRating = productData.reviews.reduce((sum, review) => sum + review.rating, 0) / productData.reviews.length;
        productData.rating = Math.round(avgRating * 10) / 10;
      }
      delete productData.reviews;
      return productData;
    });

    res.json({
      products: productsWithRating,
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit)
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Failed to fetch products' });
  }
});

// Get prime deals
router.get('/prime-deals', async (req, res) => {
  try {
    const products = await Product.findAll({
      where: {
        isActive: true,
        prime_deal: true
      },
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    res.json({
      prime_deals: products.map(product => ({
        id: product.id,
        title: product.title,
        brand: product.brand,
        price: product.price,
        image_url: product.imageUrl,
        rating: product.rating
      }))
    });
  } catch (error) {
    console.error('Get prime deals error:', error);
    res.status(500).json({ message: 'Failed to fetch prime deals' });
  }
});

// Get single product by ID
router.get('/:id', async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await Product.findByPk(productId, {
      include: [
        {
          model: Review,
          as: 'reviews',
          include: ['user'],
          required: false
        }
      ]
    });

    if (!product || !product.isActive) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const productData = product.toJSON();
    
    // Calculate average rating
    if (productData.reviews && productData.reviews.length > 0) {
      const avgRating = productData.reviews.reduce((sum, review) => sum + review.rating, 0) / productData.reviews.length;
      productData.rating = Math.round(avgRating * 10) / 10;
    }

    res.json({
      product: {
        id: productData.id,
        title: productData.title,
        brand: productData.brand,
        price: productData.price,
        image_url: productData.imageUrl,
        rating: productData.rating,
        description: productData.description,
        category: productData.category,
        prime_deal: productData.prime_deal,
        stock: productData.stock,
        reviews: productData.reviews
      }
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Failed to fetch product' });
  }
});

// Create new product (Admin only)
router.post('/', authenticateToken, requireAdmin, upload.single('image'), validateProduct, async (req, res) => {
  try {
    const productData = req.body;
    
    // Handle image upload
    if (req.file) {
      productData.imageUrl = `/uploads/${req.file.filename}`;
    }

    // Enforce max 3 exclusive prime deals
    if (String(productData.prime_deal) === 'true' || productData.prime_deal === true) {
      const currentPrimeCount = await Product.count({ where: { isActive: true, prime_deal: true } });
      if (currentPrimeCount >= 3) {
        return res.status(400).json({ message: 'Maximum of 3 prime deal products allowed' });
      }
      productData.prime_deal = true;
    }

    const product = await Product.create(productData);

    res.status(201).json({
      message: 'Product created successfully',
      product: {
        id: product.id,
        title: product.title,
        brand: product.brand,
        price: product.price,
        image_url: product.imageUrl,
        rating: product.rating,
        category: product.category,
        prime_deal: product.prime_deal
      }
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Failed to create product' });
  }
});

// Update product (Admin only)
router.put('/:id', authenticateToken, requireAdmin, upload.single('image'), validateProduct, async (req, res) => {
  try {
    const productId = req.params.id;
    const productData = req.body;

    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Handle image upload
    if (req.file) {
      // Delete old image if exists
      if (product.imageUrl) {
        const oldImagePath = path.join(__dirname, '..', product.imageUrl);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      productData.imageUrl = `/uploads/${req.file.filename}`;
    }

    // Enforce max 3 exclusive prime deals if turning on prime_deal
    if (String(productData.prime_deal) === 'true' || productData.prime_deal === true) {
      if (!product.prime_deal) {
        const currentPrimeCount = await Product.count({ where: { isActive: true, prime_deal: true } });
        if (currentPrimeCount >= 3) {
          return res.status(400).json({ message: 'Maximum of 3 prime deal products allowed' });
        }
      }
      productData.prime_deal = true;
    }

    await product.update(productData);

    res.json({
      message: 'Product updated successfully',
      product: {
        id: product.id,
        title: product.title,
        brand: product.brand,
        price: product.price,
        image_url: product.imageUrl,
        rating: product.rating,
        category: product.category,
        prime_deal: product.prime_deal
      }
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Failed to update product' });
  }
});

// Delete product (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await Product.findByPk(productId);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Soft delete
    await product.update({ isActive: false });

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Failed to delete product' });
  }
});

module.exports = router;


