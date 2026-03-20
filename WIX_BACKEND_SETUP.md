// WIX BACKEND SETUP GUIDE
// Create these files in your Wix site's Backend folder

/**
 * ====================================================================
 * FILE 1: backend/products.js
 * ====================================================================
 */

import wixData from 'wix-data';
import { ok, badRequest, serverError } from 'wix-http-functions';

export async function get_products(request) {
  try {
    const products = await wixData.query('Products')
      .ascending('_createdDate')
      .find();
    
    return ok({ 
      items: products.items 
    });
  } catch (error) {
    return serverError({ error: error.message });
  }
}

export async function get_product(request) {
  const id = request.query.id;
  
  if (!id) {
    return badRequest({ error: 'Product ID is required' });
  }

  try {
    const product = await wixData.queryReferenced('Products', id, 'items')
      .find();
    
    if (!product.items.length) {
      return badRequest({ error: 'Product not found' });
    }
    
    return ok({ product: product.items[0] });
  } catch (error) {
    return serverError({ error: error.message });
  }
}

export async function post_addProduct(request) {
  const body = request.body.json();

  // Validation
  if (!body.name || !body.price || !body.category) {
    return badRequest({ error: 'Missing required fields' });
  }

  try {
    const result = await wixData.insert('Products', {
      name: body.name,
      price: body.price,
      category: body.category,
      description: body.description || '',
      imageUrl: body.imageUrl || '',
      featured: body.featured || false,
    });

    return ok({ 
      productId: result._id,
      message: `Product "${body.name}" added successfully`
    });
  } catch (error) {
    return serverError({ error: error.message });
  }
}

export async function post_deleteProduct(request) {
  const id = request.body.json().id;

  if (!id) {
    return badRequest({ error: 'Product ID is required' });
  }

  try {
    await wixData.remove('Products', id);
    return ok({ message: 'Product deleted successfully' });
  } catch (error) {
    return serverError({ error: error.message });
  }
}

export async function post_updateProduct(request) {
  const body = request.body.json();
  const id = body.id;

  if (!id) {
    return badRequest({ error: 'Product ID is required' });
  }

  try {
    const updated = await wixData.update('Products', { _id: id, ...body });
    return ok({ product: updated });
  } catch (error) {
    return serverError({ error: error.message });
  }
}

/**
 * ====================================================================
 * FILE 2: backend/users.js
 * ====================================================================
 */

import wixUsers from 'wix-users';
import wixData from 'wix-data';
import { ok, badRequest, serverError, unauthorized } from 'wix-http-functions';
import crypto from 'crypto';

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

export async function post_signUp(request) {
  const body = request.body.json();
  const { email, password, name } = body;

  if (!email || !password || !name) {
    return badRequest({ error: 'Missing required fields' });
  }

  if (password.length < 6) {
    return badRequest({ error: 'Password must be at least 6 characters' });
  }

  try {
    // Check if user already exists
    const existing = await wixData.query('Users')
      .eq('email', email)
      .find();

    if (existing.items.length > 0) {
      return badRequest({ error: 'Email already registered' });
    }

    // Create new user
    const hashedPassword = hashPassword(password);
    const token = generateToken();

    const result = await wixData.insert('Users', {
      email,
      password: hashedPassword,
      name,
      token,
      createdDate: new Date(),
    });

    return ok({
      userId: result._id,
      email: result.email,
      name: result.name,
      token: result.token,
      message: 'Account created successfully'
    });
  } catch (error) {
    return serverError({ error: error.message });
  }
}

export async function post_signIn(request) {
  const body = request.body.json();
  const { email, password } = body;

  if (!email || !password) {
    return badRequest({ error: 'Email and password are required' });
  }

  try {
    const users = await wixData.query('Users')
      .eq('email', email)
      .find();

    if (!users.items.length) {
      return unauthorized({ error: 'Invalid email or password' });
    }

    const user = users.items[0];
    const hashedPassword = hashPassword(password);

    if (user.password !== hashedPassword) {
      return unauthorized({ error: 'Invalid email or password' });
    }

    // Generate new token
    const token = generateToken();
    await wixData.update('Users', { _id: user._id, token });

    return ok({
      userId: user._id,
      email: user.email,
      name: user.name,
      token,
    });
  } catch (error) {
    return serverError({ error: error.message });
  }
}

export async function get_getUser(request) {
  const id = request.query.id;

  if (!id) {
    return badRequest({ error: 'User ID is required' });
  }

  try {
    const user = await wixData.get('Users', id);

    return ok({
      userId: user._id,
      email: user.email,
      name: user.name,
    });
  } catch (error) {
    return serverError({ error: error.message });
  }
}

/**
 * ====================================================================
 * FILE 3: backend/orders.js
 * ====================================================================
 */

import wixData from 'wix-data';
import { ok, badRequest, serverError } from 'wix-http-functions';

export async function post_createOrder(request) {
  const body = request.body.json();
  const { userId, items, totalAmount, shippingAddress } = body;

  if (!userId || !items || !totalAmount) {
    return badRequest({ error: 'Missing required fields' });
  }

  try {
    const order = await wixData.insert('Orders', {
      userId,
      items,
      totalAmount,
      shippingAddress,
      status: 'pending',
      createdDate: new Date(),
    });

    return ok({
      orderId: order._id,
      message: 'Order created successfully'
    });
  } catch (error) {
    return serverError({ error: error.message });
  }
}

export async function get_getOrders(request) {
  const userId = request.query.userId;

  if (!userId) {
    return badRequest({ error: 'User ID is required' });
  }

  try {
    const orders = await wixData.query('Orders')
      .eq('userId', userId)
      .descending('_createdDate')
      .find();

    return ok({ items: orders.items });
  } catch (error) {
    return serverError({ error: error.message });
  }
}

/**
 * ====================================================================
 * FILE 4: backend/cart.js
 * ====================================================================
 */

import wixData from 'wix-data';
import { ok, badRequest, serverError } from 'wix-http-functions';

export async function get_getCart(request) {
  const userId = request.query.userId;

  if (!userId) {
    return badRequest({ error: 'User ID is required' });
  }

  try {
    const cart = await wixData.query('Carts')
      .eq('userId', userId)
      .find();

    if (!cart.items.length) {
      return ok({ items: [] });
    }

    return ok({ items: cart.items[0].items || [] });
  } catch (error) {
    return serverError({ error: error.message });
  }
}

export async function post_updateCart(request) {
  const body = request.body.json();
  const { userId, items } = body;

  if (!userId) {
    return badRequest({ error: 'User ID is required' });
  }

  try {
    // Check if cart exists
    const existing = await wixData.query('Carts')
      .eq('userId', userId)
      .find();

    if (existing.items.length > 0) {
      // Update existing cart
      await wixData.update('Carts', {
        _id: existing.items[0]._id,
        userId,
        items: items || [],
        updatedDate: new Date(),
      });
    } else {
      // Create new cart
      await wixData.insert('Carts', {
        userId,
        items: items || [],
        createdDate: new Date(),
      });
    }

    return ok({ message: 'Cart updated successfully' });
  } catch (error) {
    return serverError({ error: error.message });
  }
}

/**
 * ====================================================================
 * WIX COLLECTIONS SETUP
 * ====================================================================
 * 
 * Create these Collections in Wix Data using the correct field types:
 * 
 * 1. PRODUCTS
 * - _id (auto ID)
 * - name (text, required)
 * - price (number, required)
 * - category (text, required)
 * - description (long text)
 * - imageUrl (text - store as URL/base64)
 * - featured (boolean)
 * - _createdDate (date auto)
 * - _updatedDate (date auto)
 * 
 * 2. USERS
 * - _id (auto ID)
 * - email (text, unique, indexed)
 * - password (text - store hashed)
 * - name (text)
 * - token (text)
 * - createdDate (date)
 * 
 * 3. ORDERS
 * - _id (auto ID)
 * - userId (text, indexed)
 * - items (object array)
 *   - productId
 *   - quantity
 *   - price
 * - totalAmount (number)
 * - shippingAddress (text)
 * - status (text: pending/confirmed/shipped/delivered)
 * - _createdDate (date auto)
 * 
 * 4. CARTS
 * - _id (auto ID)
 * - userId (text, unique, indexed)
 * - items (object array)
 *   - productId
 *   - quantity
 * - createdDate (date)
 * - updatedDate (date)
 */
