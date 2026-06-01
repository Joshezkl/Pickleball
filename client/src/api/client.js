import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

let getPin = () => sessionStorage.getItem('adminPin') || '';

export function setPinGetter(fn) {
  getPin = fn;
}

api.interceptors.request.use((config) => {
  const pin = getPin();
  if (pin) {
    config.headers['x-admin-pin'] = pin;
  }
  return config;
});

export default api;
