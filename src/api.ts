import { SpotStatus, ParkingSpot, Reservation, Vehicle, Notification, Watch } from './types';

const API_URL = '/api';

async function fetchWithAuth(url: string, options: any = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers
  };

  try {
    const fullUrl = `${API_URL}${url}`;
    const response = await fetch(fullUrl, { ...options, headers });
    const contentType = response.headers.get('content-type');
    const isJson = contentType && contentType.includes('application/json');
    const text = await response.text();

    if (!response.ok) {
      if (response.status === 401 && url !== '/auth/login') {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      
      let errorMessage = `API Error ${response.status} (${response.statusText}) on ${fullUrl}`;
      if (isJson) {
        try {
          const errorData = JSON.parse(text);
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          // Fallback to text if JSON parse fails
        }
      }
      throw new Error(errorMessage);
    }

    if (!isJson) {
      throw new Error(`Expected JSON response from ${fullUrl} but received ${contentType || 'unknown content'}. Body starts with: ${text.substring(0, 100)}`);
    }

    try {
      return JSON.parse(text);
    } catch (e) {
      throw new Error(`Failed to parse JSON response from ${url}. Body starts with: ${text.substring(0, 100)}`);
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(`Network error or unexpected failure fetching ${url}`);
  }
}

export const api = {
  auth: {
    login: async (credentials: any) => {
      const data = await fetchWithAuth('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
      });
      localStorage.setItem('token', data.token);
      return data.user;
    },
    register: async (userData: any) => {
      const data = await fetchWithAuth('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
      });
      localStorage.setItem('token', data.token);
      return data.user;
    },
    me: () => fetchWithAuth('/auth/me'),
    logout: () => {
      localStorage.removeItem('token');
    }
  },
  spots: {
    getAll: () => fetchWithAuth('/spots'),
    getOne: (id: string) => fetchWithAuth(`/spots/${id}`),
    create: (data: any) => fetchWithAuth('/spots', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    update: (id: string, data: any) => fetchWithAuth(`/spots/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    })
  },
  reservations: {
    getAll: () => fetchWithAuth('/reservations'),
    create: (spotId: string, userId?: string) => fetchWithAuth('/reservations', {
      method: 'POST',
      body: JSON.stringify({ spotId, userId })
    }),
    cancel: (id: string) => fetchWithAuth(`/reservations/${id}/cancel`, {
      method: 'PATCH'
    })
  },
  users: {
    getAll: () => fetchWithAuth('/users')
  },
  vehicles: {
    getAll: () => fetchWithAuth('/vehicles'),
    create: (data: any) => fetchWithAuth('/vehicles', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    delete: (id: string) => fetchWithAuth(`/vehicles/${id}`, {
      method: 'DELETE'
    }),
    setDefault: (id: string) => fetchWithAuth(`/vehicles/${id}/default`, {
      method: 'PATCH'
    })
  },
  transactions: {
    getAll: () => fetchWithAuth('/transactions'),
    create: (data: any) => fetchWithAuth('/transactions', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },
  notifications: {
    getAll: () => fetchWithAuth('/notifications'),
    markAsRead: (id: string) => fetchWithAuth(`/notifications/${id}/read`, {
      method: 'PATCH'
    })
  },
  watches: {
    getAll: () => fetchWithAuth('/watches'),
    create: (data: any) => fetchWithAuth('/watches', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    delete: (id: string) => fetchWithAuth(`/watches/${id}`, {
      method: 'DELETE'
    })
  },
  screens: {
    getAll: () => fetchWithAuth('/screens'),
    update: (data: any) => fetchWithAuth('/screens', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }
};
