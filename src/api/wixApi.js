// Wix API utility functions
import { WIX_API } from '../config/wixConfig';

const DIRECT_WIX_ENDPOINTS = {
  GET_PRODUCTS: 'https://gabyibyishaka.wixsite.com/my-site-1/_functions/getProducts',
  CREATE_CONTACT_MESSAGE: 'https://gabyibyishaka.wixsite.com/my-site-1/_functions/createContactMessage',
  GET_CONTACT_MESSAGES: 'https://gabyibyishaka.wixsite.com/my-site-1/_functions/getcontacts',
  MARK_CONTACT_AS_READ: 'https://gabyibyishaka.wixsite.com/my-site-1/_functions/markContactAsRead',
};

function normalizeProduct(item = {}) {
  const numericPrice = Number(item.price);

  return {
    ...item,
    id: item.id || item._id,
    image: item.image || item.imageUrl,
    price: Number.isFinite(numericPrice) ? Math.round(numericPrice * 1000) : item.price,
    featured: item.featured === true || item.featured === 'true',
  };
}

function normalizeProductsResponse(data) {
  const items = Array.isArray(data)
    ? data
    : Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.data)
        ? data.data
      : Array.isArray(data?.products)
        ? data.products
        : [];

  return items.map(normalizeProduct);
}

export async function fetchFromWix(url, options = {}) {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`Wix API error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Wix API call failed:', error);
    throw error;
  }
}

// Product APIs
export async function getProducts() {
  const data = await fetchFromWix(DIRECT_WIX_ENDPOINTS.GET_PRODUCTS, {
    method: 'POST',
    body: JSON.stringify({}),
  });

  return {
    items: normalizeProductsResponse(data),
  };
}

export async function getProduct(id) {
  return fetchFromWix(`${WIX_API.GET_PRODUCT}?id=${id}`);
}

export async function addProduct(productData) {
  return fetchFromWix(WIX_API.ADD_PRODUCT, {
    method: 'POST',
    body: JSON.stringify(productData),
  });
}

export async function deleteProduct(id) {
  return fetchFromWix(WIX_API.DELETE_PRODUCT, {
    method: 'POST',
    body: JSON.stringify({ id }),
  });
}

export async function updateProduct(id, productData) {
  return fetchFromWix(WIX_API.UPDATE_PRODUCT, {
    method: 'POST',
    body: JSON.stringify({ id, ...productData }),
  });
}

// User/Auth APIs
export async function signUp(email, password, name) {
  return fetchFromWix(WIX_API.SIGN_UP, {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  });
}

export async function signIn(email, password) {
  return fetchFromWix(WIX_API.SIGN_IN, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function getUser(userId) {
  return fetchFromWix(`${WIX_API.GET_USER}?id=${userId}`);
}

// Order APIs
export async function createOrder(orderData) {
  return fetchFromWix(WIX_API.CREATE_ORDER, {
    method: 'POST',
    body: JSON.stringify(orderData),
  });
}

export async function getOrders(userId) {
  return fetchFromWix(`${WIX_API.GET_ORDERS}?userId=${userId}`);
}

// Cart APIs
export async function getCart(userId) {
  return fetchFromWix(`${WIX_API.GET_CART}?userId=${userId}`);
}

export async function updateCart(userId, cartData) {
  return fetchFromWix(WIX_API.UPDATE_CART, {
    method: 'POST',
    body: JSON.stringify({ userId, ...cartData }),
  });
}

export async function createContactMessage(contactData) {
  return fetchFromWix(DIRECT_WIX_ENDPOINTS.CREATE_CONTACT_MESSAGE, {
    method: 'POST',
    body: JSON.stringify(contactData),
  });
}

export async function getContactMessages(limit = 100) {
  const data = await fetchFromWix(DIRECT_WIX_ENDPOINTS.GET_CONTACT_MESSAGES, {
    method: 'POST',
    body: JSON.stringify({ limit }),
  });

  const items = Array.isArray(data)
    ? data
    : Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.data)
        ? data.data
        : [];

  return { items };
}

export async function markContactAsRead(contactId) {
  if (!contactId) {
    throw new Error('contactId is required');
  }

  return fetchFromWix(DIRECT_WIX_ENDPOINTS.MARK_CONTACT_AS_READ, {
    method: 'POST',
    body: JSON.stringify({ contactId, status: 'read' }),
  });
}
