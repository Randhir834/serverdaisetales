import Product from '../models/Product.js';

const toDataUrl = (file) => {
  if (!file) return null;
  const base64 = file.buffer.toString('base64');
  return `data:${file.mimetype};base64,${base64}`;
};

// Get all products
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching products',
      error: error.message
    });
  }
};

// Get single product
export const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching product',
      error: error.message
    });
  }
};

// Create product
export const createProduct = async (req, res) => {
  try {
    const { name, price, image, description, category } = req.body;
    
    // Handle multiple images from files
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map(file => toDataUrl(file));
    }
    
    // Handle images from URLs (comma-separated or array)
    if (!images.length && image) {
      const imageUrls = Array.isArray(image) ? image : image.split(',').map(url => url.trim()).filter(Boolean);
      images = imageUrls;
    }
    
    if (!name || !price || images.length === 0 || !description) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields including at least one image'
      });
    }

    const product = await Product.create({
      name,
      price,
      images,
      image: images[0], // Keep first image in legacy field for backwards compatibility
      description,
      category: category || 'jewelry'
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating product',
      error: error.message
    });
  }
};

// Update product
export const updateProduct = async (req, res) => {
  try {
    const { name, price, description, category, keepImages, existingImagesJson } = req.body;
    
    // Parse existing images from JSON if provided
    let existingImages = [];
    if (existingImagesJson) {
      try {
        existingImages = JSON.parse(existingImagesJson);
      } catch (e) {
        console.error('Failed to parse existingImagesJson:', e);
      }
    }
    
    // Handle multiple images from files
    let newImages = [];
    if (req.files && req.files.length > 0) {
      newImages = req.files.map(file => toDataUrl(file));
    }
    
    const updateData = {
      name,
      price,
      description,
      category
    };

    // Handle images
    if (newImages.length > 0 && existingImages.length > 0) {
      // Combine existing and new images
      const allImages = [...existingImages, ...newImages];
      updateData.images = allImages;
      updateData.image = allImages[0];
    } else if (newImages.length > 0) {
      // Only new images
      updateData.images = newImages;
      updateData.image = newImages[0];
    } else if (keepImages === 'true' && existingImages.length > 0) {
      // Keep only existing images
      updateData.images = existingImages;
      updateData.image = existingImages[0];
    }
    
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating product',
      error: error.message
    });
  }
};

// Delete product
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting product',
      error: error.message
    });
  }
};
