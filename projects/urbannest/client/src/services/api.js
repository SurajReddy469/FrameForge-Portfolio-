import axios from 'axios';
import { initialMockProperties, initialMockInquiries } from '../data/mockProperties';
import { buildFallbackConnectivity, DEFAULT_ADVISOR } from '../data/marketData';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const STORAGE_KEYS = {
  PROPERTIES: 'urbannest_properties_v2',
  INQUIRIES: 'urbannest_inquiries_v2',
  USER: 'urbannest_user',
  FAVS: 'urbannest_favs'
};
const DATA_EVENT = 'urbannest:data-updated';

const clone = (value) => JSON.parse(JSON.stringify(value));

const notifyDataUpdated = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(DATA_EVENT));
  }
};

const readStoredList = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seeded = clone(fallback);
      localStorage.setItem(key, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Recover from malformed localStorage
  }
  const seeded = clone(fallback);
  try {
    localStorage.setItem(key, JSON.stringify(seeded));
  } catch {
    // Ignore quota errors
  }
  return seeded;
};

const writeStoredList = (key, list) => {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // Ignore quota errors
  }
  notifyDataUpdated();
};

export const normalizePropertyRecord = (item) => {
  if (!item) return null;
  const images = Array.isArray(item.images) && item.images.length > 0
    ? item.images
    : ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'];
  const gallery = Array.isArray(item.gallery) && item.gallery.length > 0
    ? item.gallery
    : images.map((url, idx) => ({
        url,
        label: idx === 0 ? 'Architectural View' : `Interior View ${idx + 1}`,
        room: idx === 0 ? 'Exterior' : 'Interior'
      }));
  const city = item.address?.city || 'Hyderabad';
  return {
    ...item,
    images,
    gallery,
    connectivity: Array.isArray(item.connectivity) && item.connectivity.length > 0
      ? item.connectivity
      : buildFallbackConnectivity(city),
    advisor: item.advisor || DEFAULT_ADVISOR,
    details: {
      carpetAreaSqFt: item.details?.carpetAreaSqFt || Math.round((item.specs?.areaSqFt || 2000) * 0.8),
      floorInfo: item.details?.floorInfo || 'Upper Level Residence',
      facing: item.details?.facing || 'East',
      furnishing: item.details?.furnishing || 'Semi-Furnished',
      possessionStatus: item.details?.possessionStatus || (item.purpose === 'For Rent' ? 'Immediate Lease' : 'Ready to Move'),
      reraId: item.details?.reraId || 'RERA Verified Listing',
      maintenanceMonthly: item.details?.maintenanceMonthly || 12000,
      developer: item.details?.developer || 'UrbanNest Partner Estates',
      architecturalStyle: item.details?.architecturalStyle || 'Contemporary Architecture',
      ...item.details
    }
  };
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 2500
});

api.interceptors.response.use(
  (response) => {
    if (
      typeof response.data === 'string' &&
      (response.data.includes('<!doctype') || response.data.includes('<html'))
    ) {
      const err = new Error('Static host: backend API not available on /api');
      err.isStaticFallback = true;
      return Promise.reject(err);
    }
    return response;
  },
  (error) => Promise.reject(error)
);

api.interceptors.request.use(
  (config) => {
    const userInfo = localStorage.getItem(STORAGE_KEYS.USER);
    if (userInfo) {
      try {
        const parsed = JSON.parse(userInfo);
        const token = parsed.isDemoMode
          ? (parsed.role === 'admin' ? 'demo-admin' : 'demo-user')
          : parsed.token;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch {
        // Ignore invalid stored user JSON
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const filterAndSortProperties = (list, params = {}) => {
  let filtered = [...list];

  if (params.search) {
    const q = params.search.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.tagline?.toLowerCase().includes(q) ||
        p.address?.city?.toLowerCase().includes(q) ||
        p.address?.street?.toLowerCase().includes(q)
    );
  }
  if (params.city && params.city !== 'All') {
    filtered = filtered.filter(
      (p) => p.address?.city?.toLowerCase() === params.city.toLowerCase()
    );
  }
  if (params.propertyType && params.propertyType !== 'All') {
    filtered = filtered.filter((p) => p.propertyType === params.propertyType);
  }
  if (params.purpose && params.purpose !== 'All') {
    filtered = filtered.filter((p) => p.purpose === params.purpose);
  }
  if (params.status && params.status !== 'All') {
    filtered = filtered.filter((p) => (p.status || 'Available') === params.status);
  }
  if (params.minPrice) {
    filtered = filtered.filter((p) => p.price >= Number(params.minPrice));
  }
  if (params.maxPrice) {
    filtered = filtered.filter((p) => p.price <= Number(params.maxPrice));
  }
  if (params.bedrooms && params.bedrooms !== 'All') {
    const bedNum = Number(params.bedrooms);
    filtered = filtered.filter((p) =>
      bedNum >= 5 ? (p.specs?.bedrooms || 0) >= 5 : p.specs?.bedrooms === bedNum
    );
  }

  if (params.sortBy === 'price-low') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (params.sortBy === 'price-high') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (params.sortBy === 'area') {
    filtered.sort((a, b) => (b.specs?.areaSqFt || 0) - (a.specs?.areaSqFt || 0));
  } else {
    filtered.sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  return filtered.map(normalizePropertyRecord);
};

export const propertyService = {
  subscribe: (listener) => {
    if (typeof window === 'undefined') return () => {};
    const handleStorage = (event) => {
      if (!event.key || event.key === STORAGE_KEYS.PROPERTIES || event.key === STORAGE_KEYS.INQUIRIES) {
        listener();
      }
    };
    window.addEventListener(DATA_EVENT, listener);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(DATA_EVENT, listener);
      window.removeEventListener('storage', handleStorage);
    };
  },

  resetDemoData: () => {
    writeStoredList(STORAGE_KEYS.PROPERTIES, clone(initialMockProperties));
    writeStoredList(STORAGE_KEYS.INQUIRIES, clone(initialMockInquiries));
  },

  getProperties: async (params = {}) => {
    try {
      const res = await api.get('/properties', { params });
      if (res.data && res.data.success && Array.isArray(res.data.data) && !res.data.isFallback) {
        return {
          ...res.data,
          data: res.data.data.map(normalizePropertyRecord)
        };
      }
      throw new Error('Using local catalog');
    } catch {
      const stored = readStoredList(STORAGE_KEYS.PROPERTIES, initialMockProperties);
      const filtered = filterAndSortProperties(stored, params);
      return {
        success: true,
        count: filtered.length,
        total: filtered.length,
        data: filtered,
        isLocalStore: true
      };
    }
  },

  getFeatured: async () => {
    try {
      const res = await api.get('/properties/featured');
      if (res.data && res.data.success && Array.isArray(res.data.data) && !res.data.isFallback) {
        return {
          ...res.data,
          data: res.data.data.map(normalizePropertyRecord)
        };
      }
      throw new Error('Using local catalog');
    } catch {
      const stored = readStoredList(STORAGE_KEYS.PROPERTIES, initialMockProperties);
      const featured = stored.filter((p) => p.featured).map(normalizePropertyRecord);
      return {
        success: true,
        data: featured,
        isLocalStore: true
      };
    }
  },

  getById: async (id) => {
    try {
      const res = await api.get(`/properties/${id}`);
      if (res.data && res.data.success && res.data.data && !res.data.isFallback) {
        return {
          ...res.data,
          data: normalizePropertyRecord(res.data.data)
        };
      }
      throw new Error('Using local catalog');
    } catch {
      const stored = readStoredList(STORAGE_KEYS.PROPERTIES, initialMockProperties);
      const match = stored.find((p) => p._id === id || p.id === id);
      if (!match) {
        return {
          success: false,
          data: null,
          isLocalStore: true
        };
      }
      return {
        success: true,
        data: normalizePropertyRecord(match),
        isLocalStore: true
      };
    }
  },

  create: async (payload) => {
    try {
      const res = await api.post('/properties', payload);
      if (res.data && res.data.success && res.data.data) {
        return {
          ...res.data,
          data: normalizePropertyRecord(res.data.data)
        };
      }
      throw new Error('Using local store');
    } catch {
      const stored = readStoredList(STORAGE_KEYS.PROPERTIES, initialMockProperties);
      const newProp = normalizePropertyRecord({
        _id: `prop-${Date.now()}`,
        status: 'Available',
        ...payload,
        createdAt: new Date().toISOString()
      });
      const next = [newProp, ...stored];
      writeStoredList(STORAGE_KEYS.PROPERTIES, next);
      return { success: true, data: newProp, isLocalStore: true };
    }
  },

  update: async (id, payload) => {
    try {
      const res = await api.put(`/properties/${id}`, payload);
      if (res.data && res.data.success && res.data.data) {
        return {
          ...res.data,
          data: normalizePropertyRecord(res.data.data)
        };
      }
      throw new Error('Using local store');
    } catch {
      const stored = readStoredList(STORAGE_KEYS.PROPERTIES, initialMockProperties);
      const index = stored.findIndex((property) => property._id === id);
      if (index >= 0) {
        const updated = normalizePropertyRecord({
          ...stored[index],
          ...payload,
          address: { ...stored[index].address, ...payload.address },
          specs: { ...stored[index].specs, ...payload.specs },
          details: { ...stored[index].details, ...payload.details },
          updatedAt: new Date().toISOString()
        });
        stored[index] = updated;
        writeStoredList(STORAGE_KEYS.PROPERTIES, stored);
        return { success: true, data: updated, isLocalStore: true };
      }
      return { success: false, data: null, isLocalStore: true };
    }
  },

  delete: async (id) => {
    try {
      const res = await api.delete(`/properties/${id}`);
      if (res.data && res.data.success) {
        return res.data;
      }
      throw new Error('Using local store');
    } catch {
      const stored = readStoredList(STORAGE_KEYS.PROPERTIES, initialMockProperties);
      const next = stored.filter((p) => p._id !== id);
      writeStoredList(STORAGE_KEYS.PROPERTIES, next);
      return { success: true, isLocalStore: true };
    }
  }
};

export const inquiryService = {
  create: async (payload) => {
    try {
      const res = await api.post('/inquiries', payload);
      if (res.data && res.data.success) {
        return res.data;
      }
      throw new Error('Using local store');
    } catch {
      const storedProps = readStoredList(STORAGE_KEYS.PROPERTIES, initialMockProperties);
      const matchedProp =
        typeof payload.property === 'object'
          ? payload.property
          : storedProps.find((p) => p._id === payload.property);

      const newInquiry = {
        _id: `inq-${Date.now()}`,
        ...payload,
        property: matchedProp
          ? {
              _id: matchedProp._id,
              title: matchedProp.title,
              price: matchedProp.price,
              address: matchedProp.address
            }
          : {
              _id: payload.property || 'prop-101',
              title: payload.propertyTitle || 'Featured Residence',
              address: { city: 'Hyderabad' }
            },
        status: 'New',
        createdAt: new Date().toISOString()
      };
      const storedInq = readStoredList(STORAGE_KEYS.INQUIRIES, initialMockInquiries);
      writeStoredList(STORAGE_KEYS.INQUIRIES, [newInquiry, ...storedInq]);
      return {
        success: true,
        message: 'Tour appointment confirmed. Your advisor will follow up shortly.',
        data: newInquiry,
        isLocalStore: true
      };
    }
  },

  getAll: async () => {
    try {
      const res = await api.get('/inquiries');
      if (res.data && res.data.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        return res.data;
      }
      throw new Error('Using local store');
    } catch {
      const storedInq = readStoredList(STORAGE_KEYS.INQUIRIES, initialMockInquiries);
      return {
        success: true,
        data: storedInq,
        isLocalStore: true
      };
    }
  },

  updateStatus: async (id, status) => {
    try {
      const res = await api.put(`/inquiries/${id}/status`, { status });
      if (res.data && res.data.success) {
        return res.data;
      }
      throw new Error('Using local store');
    } catch {
      const storedInq = readStoredList(STORAGE_KEYS.INQUIRIES, initialMockInquiries);
      const updated = storedInq.map((inq) => (inq._id === id ? { ...inq, status } : inq));
      writeStoredList(STORAGE_KEYS.INQUIRIES, updated);
      const target = updated.find((i) => i._id === id);
      return { success: true, data: target, isLocalStore: true };
    }
  },

  delete: async (id) => {
    try {
      const res = await api.delete(`/inquiries/${id}`);
      if (res.data && res.data.success) {
        return res.data;
      }
      throw new Error('Using local store');
    } catch {
      const storedInq = readStoredList(STORAGE_KEYS.INQUIRIES, initialMockInquiries);
      writeStoredList(
        STORAGE_KEYS.INQUIRIES,
        storedInq.filter((i) => i._id !== id)
      );
      return { success: true, isLocalStore: true };
    }
  }
};

const DEFAULT_AVATAR =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2394a3b8'><path d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/></svg>";

export const authService = {
  login: async (credentials) => {
    try {
      const res = await api.post('/auth/login', credentials);
      if (res.data && res.data.success) {
        return res.data;
      }
      throw new Error('Invalid API response');
    } catch (err) {
      if (credentials.email === 'admin@urbannest.com' && credentials.password === 'admin123') {
        return {
          success: true,
          data: {
            _id: 'admin-1',
            name: 'Aditya Vardhan',
            email: 'admin@urbannest.com',
            role: 'admin',
            avatar: DEFAULT_AVATAR,
            token: 'mock-jwt-admin-token',
            isDemoMode: true
          }
        };
      }
      if (credentials.email === 'user@urbannest.com' && credentials.password === 'user123') {
        return {
          success: true,
          data: {
            _id: 'user-1',
            name: 'Rahul Sharma',
            email: 'user@urbannest.com',
            role: 'user',
            avatar: DEFAULT_AVATAR,
            token: 'mock-jwt-user-token',
            isDemoMode: true
          }
        };
      }
      throw new Error(
        err.response?.data?.message || 'Invalid email or password. Please verify your credentials.'
      );
    }
  },

  register: async (userData) => {
    try {
      const res = await api.post('/auth/register', userData);
      if (res.data && res.data.success) {
        return res.data;
      }
      throw new Error('Invalid API response');
    } catch {
      return {
        success: true,
        data: {
          _id: `user-${Date.now()}`,
          name: userData.name,
          email: userData.email,
          role: 'user',
          avatar: DEFAULT_AVATAR,
          token: 'mock-jwt-registered-token',
          isDemoMode: true
        }
      };
    }
  },

  me: async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data && res.data.success) return res.data;
    } catch {
      // Fallback to locally persisted session
    }
    const local = localStorage.getItem(STORAGE_KEYS.USER);
    if (local) {
      try {
        return { success: true, data: JSON.parse(local) };
      } catch {
        return null;
      }
    }
    return null;
  },

  toggleFavorite: async (propertyId) => {
    try {
      const res = await api.post(`/auth/favorites/${propertyId}`);
      if (res.data && res.data.success) return res.data;
    } catch {
      // Handled via localStorage in AuthContext
    }
    return { success: true, isLocalStore: true };
  }
};

export default api;
