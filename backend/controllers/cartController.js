const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Get user's cart
exports.getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.userId }).populate('items.productId');

    if (!cart) {
      return res.status(200).json({ success: true, data: { items: [], totalQuantity: 0, totalPrice: 0 } });
    }

    res.json({ success: true, data: cart });
  } catch (error) {
    console.error('Error getting cart:', error);
    res.status(500).json({ success: false, message: 'حدث خطأ عند جلب سلة التسوق', error: error.message });
  }
};

// Add item to cart or update quantity
exports.addItemToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'المنتج غير موجود' });
    }

    let cart = await Cart.findOne({ userId: req.user.userId });

    if (!cart) {
      // Create new cart
      cart = new Cart({ userId: req.user.userId, items: [] });
    }

    const existingItemIndex = cart.items.findIndex(item => item.productId.toString() === productId);

    if (existingItemIndex > -1) {
      // Update quantity
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.items.push({
        productId: productId,
        quantity: quantity,
        price: product.price // Store current price at time of adding to cart
      });
    }

    await cart.save();
    // Populate product details for response
    const updatedCart = await Cart.findById(cart._id).populate('items.productId');

    res.status(200).json({ success: true, message: 'تم إضافة المنتج إلى السلة', data: updatedCart });
  } catch (error) {
    console.error('Error adding item to cart:', error);
    res.status(500).json({ success: false, message: 'حدث خطأ عند إضافة المنتج للسلة', error: error.message });
  }
};

// Update item quantity in cart
exports.updateCartItemQuantity = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (quantity <= 0) {
      return exports.removeItemFromCart(req, res); // If quantity is 0 or less, remove item
    }

    let cart = await Cart.findOne({ userId: req.user.userId });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'سلة التسوق غير موجودة' });
    }

    const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity = quantity;
      await cart.save();
      const updatedCart = await Cart.findById(cart._id).populate('items.productId');
      res.status(200).json({ success: true, message: 'تم تحديث الكمية في السلة', data: updatedCart });
    } else {
      res.status(404).json({ success: false, message: 'المنتج غير موجود في السلة' });
    }
  } catch (error) {
    console.error('Error updating cart item quantity:', error);
    res.status(500).json({ success: false, message: 'حدث خطأ عند تحديث كمية المنتج في السلة', error: error.message });
  }
};

// Remove item from cart
exports.removeItemFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    let cart = await Cart.findOne({ userId: req.user.userId });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'سلة التسوق غير موجودة' });
    }

    const initialLength = cart.items.length;
    cart.items = cart.items.filter(item => item.productId.toString() !== productId);

    if (cart.items.length === initialLength) {
      return res.status(404).json({ success: false, message: 'المنتج غير موجود في السلة للإزالة' });
    }

    await cart.save();
    const updatedCart = await Cart.findById(cart._id).populate('items.productId');
    res.status(200).json({ success: true, message: 'تمت إزالة المنتج من السلة', data: updatedCart });
  } catch (error) {
    console.error('Error removing item from cart:', error);
    res.status(500).json({ success: false, message: 'حدث خطأ عند إزالة المنتج من السلة', error: error.message });
  }
};

// Clear entire cart
exports.clearCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user.userId });

    if (!cart) {
      return res.status(200).json({ success: true, message: 'سلة التسوق فارغة بالفعل' });
    }

    cart.items = [];
    await cart.save();
    res.status(200).json({ success: true, message: 'تم مسح سلة التسوق بالكامل', data: cart });
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({ success: false, message: 'حدث خطأ عند مسح سلة التسوق', error: error.message });
  }
};

