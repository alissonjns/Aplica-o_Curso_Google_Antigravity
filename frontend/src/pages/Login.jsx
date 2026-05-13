import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, AlertCircle, Mail, Lock } from 'lucide-react';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    
    if (isRegister && password.length < 8) {
      setError('A senha deve conter no mínimo 8 caracteres.');
      return;
    }

    try {
      if (isRegister) {
        await api.post('/auth/register', { email, password });
        setIsRegister(false);
        setPassword('');
        setSuccessMsg('Conta criada com sucesso! Por favor, faça login.');
      } else {
        const res = await api.post('/auth/login', { email, password });
        login(res.data.user, res.data.token);
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Ocorreu um erro');
    }
  };

  return (
    <div className="flex justify-center items-center" style={{ minHeight: '100vh', padding: '1rem' }}>
      <div className="card" style={{ width: '100%', maxWidth: '400px', padding: '2rem', animation: 'pop 0.3s ease-out' }}>
        <div className="flex flex-col items-center justify-center mb-4">
          <div style={{
            width: '4rem', height: '4rem',
            backgroundColor: 'var(--accent-primary)',
            borderRadius: '1rem',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '1rem',
            boxShadow: '0 0 20px rgba(99,102,241,0.4)'
          }}>
            <CheckCircle size={32} color="white" />
          </div>
          <h1 className="text-3xl font-bold text-center">TaskHero</h1>
          <p className="text-muted text-center mt-4">
            {isRegister ? 'Crie sua conta para começar.' : 'Bem vindo de volta, herói.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2" style={{ padding: '1rem', borderRadius: '0.5rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--accent-danger)', fontSize: '0.875rem' }}>
            <AlertCircle size={18} color="var(--accent-danger)" style={{ minWidth: '18px' }} />
            <span style={{ color: 'var(--text-main)' }}>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 flex items-center gap-2" style={{ padding: '1rem', borderRadius: '0.5rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--accent-success)', fontSize: '0.875rem' }}>
            <CheckCircle size={18} color="var(--accent-success)" style={{ minWidth: '18px' }} />
            <span style={{ color: 'var(--text-main)' }}>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex-col gap-4">
          <div className="flex-col gap-2" style={{ position: 'relative' }}>
            <label className="text-muted font-bold" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginLeft: '0.25rem' }}>Email</label>
            <Mail size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', bottom: '0.85rem' }} />
            <input 
              type="email" 
              placeholder="exemplo@email.com" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required
              style={{ width: '100%', paddingLeft: '3rem' }}
            />
          </div>
          
          <div className="flex-col gap-2 mt-4" style={{ position: 'relative' }}>
            <label className="text-muted font-bold" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginLeft: '0.25rem' }}>Senha</label>
            <Lock size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', bottom: '0.85rem' }} />
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required
              minLength={isRegister ? 8 : undefined}
              style={{ width: '100%', paddingLeft: '3rem' }}
            />
          </div>
          
          {isRegister && (
            <p className="text-muted mt-4 flex items-center gap-2" style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>
              <Lock size={12} /> A senha deve conter no mínimo 8 caracteres.
            </p>
          )}

          <button type="submit" className="btn-primary mt-6 w-full">
            {isRegister ? 'Criar Minha Conta' : 'Acessar o Painel'}
          </button>
        </form>

        <p className="text-center mt-8 text-muted" style={{ fontSize: '0.875rem' }}>
          {isRegister ? 'Já tem uma conta?' : 'Ainda não é um herói?'}
          <button 
            type="button"
            className="font-bold"
            style={{ marginLeft: '0.5rem', color: 'var(--accent-primary)' }}
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
              setSuccessMsg('');
            }}
          >
            {isRegister ? 'Faça login' : 'Cadastre-se'}
          </button>
        </p>
      </div>
    </div>
  );
}
