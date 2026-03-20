import { useState, useEffect } from 'react';
import { getProducts } from '../api/wixApi';
import { PRODUCTS } from '../constants/products'; // Fallback to local products

const PRODUCTS_CACHE_KEY = 'productsCache';
const PRODUCTS_CACHE_TTL = 5 * 60 * 1000;

let memoryCachedProducts = null;
let memoryCacheTime = 0;
let pendingProductsRequest = null;

function getFallbackProducts() {
  const adminProducts = JSON.parse(localStorage.getItem('adminProducts')) || [];
  return [...PRODUCTS, ...adminProducts];
}

function readCachedProducts() {
  try {
    const rawCache = localStorage.getItem(PRODUCTS_CACHE_KEY);
    if (!rawCache) {
      return null;
    }

    const parsedCache = JSON.parse(rawCache);
    if (!Array.isArray(parsedCache.items) || !parsedCache.savedAt) {
      return null;
    }

    if (Date.now() - parsedCache.savedAt > PRODUCTS_CACHE_TTL) {
      return null;
    }

    return parsedCache.items;
  } catch {
    return null;
  }
}

function saveCachedProducts(items) {
  memoryCachedProducts = items;
  memoryCacheTime = Date.now();
  localStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify({
    items,
    savedAt: memoryCacheTime,
  }));
}

export function clearProductsCache() {
  memoryCachedProducts = null;
  memoryCacheTime = 0;
  localStorage.removeItem(PRODUCTS_CACHE_KEY);
}

export function useProducts() {
  const [products, setProducts] = useState(() => {
    if (memoryCachedProducts && Date.now() - memoryCacheTime < PRODUCTS_CACHE_TTL) {
      return memoryCachedProducts;
    }

    return readCachedProducts() || [];
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAllProducts = async () => {
      if (memoryCachedProducts && Date.now() - memoryCacheTime < PRODUCTS_CACHE_TTL) {
        setProducts(memoryCachedProducts);
        setLoading(false);
        return;
      }

      const cachedProducts = readCachedProducts();
      if (cachedProducts) {
        memoryCachedProducts = cachedProducts;
        memoryCacheTime = Date.now();
        setProducts(cachedProducts);
        setLoading(false);
        return;
      }

      try {
        if (!pendingProductsRequest) {
          pendingProductsRequest = getProducts();
        }

        const data = await pendingProductsRequest;
        const fetchedProducts = data.items || [];
        saveCachedProducts(fetchedProducts);
        setProducts(fetchedProducts);
        setError(null);
      } catch (err) {
        console.warn('Failed to fetch from Wix, using local products:', err);
        setError(err);
        setProducts(getFallbackProducts());
      } finally {
        pendingProductsRequest = null;
        setLoading(false);
      }
    };

    fetchAllProducts();
  }, []);

  return { products, loading, error };
}
