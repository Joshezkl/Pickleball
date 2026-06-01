import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { AdminPinProvider } from './context/AdminPinContext.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AdminPinProvider>
      <App />
    </AdminPinProvider>
  </React.StrictMode>
);
