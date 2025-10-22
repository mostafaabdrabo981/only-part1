import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import * as StorageService from './services/StorageService';
import { CsrfProvider } from './context/CsrfProvider.jsx'; // Import the provider

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <CsrfProvider>
        <App />
      </CsrfProvider>
    </BrowserRouter>
  </StrictMode>,
)
