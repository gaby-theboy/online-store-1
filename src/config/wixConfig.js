// Wix Configuration
// Replace WIX_SITE_URL with your actual Wix site URL

const WIX_SITE_URL = 'https://your-wix-site.com'; // Replace with your Wix URL

// API Endpoints - Update these after setting up Wix backend
export const WIX_API = {
  // Products endpoints
  GET_PRODUCTS: `${WIX_SITE_URL}/_functions/products`,
  ADD_PRODUCT: `${WIX_SITE_URL}/_functions/addProduct`,
  GET_PRODUCT: `${WIX_SITE_URL}/_functions/product`,
  DELETE_PRODUCT: `${WIX_SITE_URL}/_functions/deleteProduct`,
  UPDATE_PRODUCT: `${WIX_SITE_URL}/_functions/updateProduct`,

  // Users endpoints
  SIGN_UP: `${WIX_SITE_URL}/_functions/signUp`,
  SIGN_IN: `${WIX_SITE_URL}/_functions/signIn`,
  GET_USER: `${WIX_SITE_URL}/_functions/getUser`,

  // Orders endpoints
  CREATE_ORDER: `${WIX_SITE_URL}/_functions/createOrder`,
  GET_ORDERS: `${WIX_SITE_URL}/_functions/getOrders`,

  // Cart endpoints
  GET_CART: `${WIX_SITE_URL}/_functions/getCart`,
  UPDATE_CART: `${WIX_SITE_URL}/_functions/updateCart`,
};

export const setWixSiteUrl = (url) => {
  const baseUrl = url.replace(/\/$/, ''); // Remove trailing slash
  Object.keys(WIX_API).forEach(key => {
    WIX_API[key] = WIX_API[key].replace(WIX_SITE_URL, baseUrl);
  });
};
