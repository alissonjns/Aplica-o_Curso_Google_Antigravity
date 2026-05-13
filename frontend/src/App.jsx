import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import api from './api/client';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import Calendar from './pages/Calendar';
import Achievements from './pages/Achievements';
import Reports from './pages/Reports';
import Sidebar from './components/Sidebar';
import { ShieldAlert, Lock } from 'lucide-react';

const PrivateRoute = ({ children, requireAdmin }) => {
  const { token, user, login, logout } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  
  if (!token) return <Navigate to="/login" />;
  if (requireAdmin && user?.role !== 'admin') return <Navigate to="/" />;

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError('A senha deve ter no mínimo 8 caracteres.');
      return;
    }
    try {
      await api.patch('/auth/change-password', { newPassword }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Atualiza o contexto do usuário para remover a flag
      const updatedUser = { ...user, needsPasswordChange: false };
      login(updatedUser, token);
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao trocar a senha.');
    }
  };

  return (
    <div style={{ paddingLeft: '260px', width: '100%', minHeight: '100vh', position: 'relative' }}>
      <Sidebar />
      <main style={{ padding: '2rem' }}>
        {children}
      </main>

      {/* MODAL BLOQUEADOR DE SENHA FRACA */}
      {user?.needsPasswordChange && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.95)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)' }}>
          <div className="card w-full max-w-md p-8" style={{ animation: 'pop 0.3s ease-out', border: '1px solid var(--accent-danger)' }}>
            <div className="flex flex-col items-center justify-center mb-6">
              <div className="w-16 h-16 bg-[rgba(239,68,68,0.1)] rounded-full flex items-center justify-center mb-4">
                <ShieldAlert size={32} color="var(--accent-danger)" />
              </div>
              <h2 className="text-2xl font-bold text-center text-[var(--accent-danger)]">Segurança Comprometida</h2>
              <p className="text-muted text-center mt-2 text-sm">
                Detectamos que sua senha atual é fraca. Para continuar usando a plataforma, você precisa criar uma nova senha mais forte.
              </p>
            </div>

            {error && <div className="mb-4 text-center text-[var(--accent-danger)] text-sm">{error}</div>}

            <form onSubmit={handlePasswordChange} className="flex-col gap-4">
              <div className="flex-col gap-2 relative">
                <label className="text-sm font-bold ml-1 text-muted uppercase tracking-wider">Nova Senha Forte</label>
                <Lock size={18} className="absolute left-4 bottom-3" color="var(--text-muted)" />
                <input 
                  type="password" 
                  placeholder="No mínimo 8 caracteres" 
                  value={newPassword} 
                  onChange={(e) => setNewPassword(e.target.value)} 
                  required
                  minLength={8}
                  className="pl-12 w-full"
                />
              </div>
              <button type="submit" className="w-full mt-4 flex justify-center py-3 rounded-lg font-bold text-white transition-all hover:opacity-90" style={{ backgroundColor: 'var(--accent-danger)' }}>
                Atualizar e Desbloquear
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/calendar" element={<PrivateRoute><Calendar /></PrivateRoute>} />
      <Route path="/achievements" element={<PrivateRoute><Achievements /></PrivateRoute>} />
      <Route path="/reports" element={<PrivateRoute><Reports /></PrivateRoute>} />
      <Route path="/admin" element={<PrivateRoute requireAdmin={true}><AdminPanel /></PrivateRoute>} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
