import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, Private } from './lib/auth'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Editor from './pages/Editor'
import Invitation from './pages/Invitation'
import JourJ from './pages/JourJ'
import Ecran from './pages/Ecran'
import Imprimer from './pages/Imprimer'
import Demo from './pages/Demo'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/connexion" element={<Login />} />
          <Route path="/app" element={<Private><Dashboard /></Private>} />
          <Route path="/app/e/:id" element={<Private><Editor /></Private>} />
          <Route path="/i/:slug" element={<Invitation />} />
          <Route path="/exemple/:theme" element={<Demo />} />
          <Route path="/j/:slug" element={<JourJ />} />
          <Route path="/j/:slug/ecran" element={<Ecran />} />
          <Route path="/imprimer/:slug" element={<Imprimer />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
)
