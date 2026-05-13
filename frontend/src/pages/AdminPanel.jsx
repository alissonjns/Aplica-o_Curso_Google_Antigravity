import React, { useEffect, useState } from 'react';
import api from '../api/client';
import { Trash2, Shield, User, UserPlus, Users, LayoutList, CheckSquare } from 'lucide-react';

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalTasks: 0, completedTasks: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Controle de Modal/Formulário
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('user');

  const fetchData = async () => {
    try {
      const [usersRes, statsRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/stats')
      ]);
      setUsers(usersRes.data);
      setStats(statsRes.data);
      setLoading(false);
    } catch (err) {
      setError('Erro ao carregar dados do painel.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Atenção: Tem certeza que deseja excluir este usuário permanentemente?')) return;
    
    try {
      setError('');
      setSuccessMsg('');
      await api.delete(`/admin/users/${id}`);
      setSuccessMsg('Usuário excluído com sucesso.');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao excluir usuário');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccessMsg('');
      await api.post('/admin/users', { email: newEmail, password: newPassword, role: newRole });
      setSuccessMsg(`Usuário ${newEmail} criado com sucesso.`);
      setNewEmail('');
      setNewPassword('');
      setNewRole('user');
      setShowCreateForm(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao criar usuário');
    }
  };

  return (
    <div className="container" style={{ margin: 0, maxWidth: '100%', padding: 0 }}>
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl">Centro de Comando</h1>
          <p className="text-muted">Visão global e gerenciamento da plataforma</p>
        </div>
        <button 
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="btn-primary flex items-center gap-2"
        >
          <UserPlus size={18} />
          Novo Usuário
        </button>
      </header>

      {error && <div className="mb-4 badge badge-alta p-3" style={{borderRadius: '8px', fontSize: '1rem'}}>{error}</div>}
      {successMsg && <div className="mb-4 badge badge-baixa p-3" style={{borderRadius: '8px', fontSize: '1rem'}}>{successMsg}</div>}

      {/* Cards de Estatísticas Globais */}
      <div className="flex gap-4 mb-8" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
        <div className="card flex items-center gap-4">
          <div className="p-4 rounded-full" style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)' }}>
            <Users size={32} color="var(--accent-primary)" />
          </div>
          <div>
            <p className="text-muted text-sm uppercase font-bold">Total de Usuários</p>
            <h2 className="text-3xl">{stats.totalUsers}</h2>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="p-4 rounded-full" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
            <LayoutList size={32} color="var(--accent-warning)" />
          </div>
          <div>
            <p className="text-muted text-sm uppercase font-bold">Tarefas Criadas</p>
            <h2 className="text-3xl">{stats.totalTasks}</h2>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="p-4 rounded-full" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
            <CheckSquare size={32} color="var(--accent-success)" />
          </div>
          <div>
            <p className="text-muted text-sm uppercase font-bold">Tarefas Concluídas</p>
            <h2 className="text-3xl">{stats.completedTasks}</h2>
          </div>
        </div>
      </div>

      <div className="flex gap-6 items-start" style={{ display: 'grid', gridTemplateColumns: showCreateForm ? '1fr 350px' : '1fr', transition: 'all 0.3s' }}>
        
        {/* Tabela de Usuários (Estilo Corporativo) */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="p-6 border-b" style={{ borderColor: 'var(--border-color)', backgroundColor: 'rgba(0,0,0,0.2)' }}>
            <h2 className="text-xl font-bold">Gestão de Contas</h2>
          </div>
          
          {loading ? <p className="p-6">Carregando...</p> : (
            <div style={{ overflowX: 'auto' }}>
              <table className="w-full text-left" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: 'rgba(255,255,255,0.02)' }}>
                    <th className="py-4 px-6 text-xs text-muted uppercase">ID / Conta</th>
                    <th className="py-4 px-6 text-xs text-muted uppercase">Nível</th>
                    <th className="py-4 px-6 text-xs text-muted uppercase">Engajamento</th>
                    <th className="py-4 px-6 text-xs text-muted uppercase text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, index) => (
                    <tr key={u.id} style={{ borderTop: '1px solid var(--border-color)', backgroundColor: index % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--bg-dark)] text-xs text-muted border border-[var(--border-color)]">
                            {u.id}
                          </div>
                          <div>
                            <span className={u.role === 'admin' ? 'font-bold' : ''}>{u.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                         {u.role === 'admin' 
                           ? <span className="badge badge-media flex items-center gap-1 w-max"><Shield size={12}/> Admin</span> 
                           : <span className="badge flex items-center gap-1 w-max" style={{ backgroundColor: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'var(--text-muted)' }}><User size={12}/> Usuário</span>
                         }
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-4">
                          <div className="flex-col">
                            <span className="text-xs text-muted">XP Total</span>
                            <span className="font-bold text-[var(--accent-primary)]">{u.points}</span>
                          </div>
                          <div className="flex-col">
                            <span className="text-xs text-muted">Streak</span>
                            <span className="font-bold">{u.current_streak}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button 
                          onClick={() => handleDelete(u.id)}
                          className="p-2 rounded hover:bg-[rgba(239,68,68,0.1)] text-[var(--text-muted)] hover:text-[var(--accent-danger)] transition-colors"
                          title="Excluir Usuário"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Formulário de Criação Lateral (Abre/Fecha) */}
        {showCreateForm && (
          <div className="card" style={{ animation: 'pop 0.3s ease-out' }}>
            <h2 className="text-xl mb-4 flex items-center gap-2 border-b pb-4" style={{ borderColor: 'var(--border-color)' }}>
              <UserPlus size={20} color="var(--accent-primary)" />
              Nova Conta
            </h2>
            <form onSubmit={handleCreateUser} className="flex-col gap-4">
              <div className="flex-col gap-2">
                <label className="text-sm font-bold">Email</label>
                <input 
                  type="email" 
                  value={newEmail} 
                  onChange={e => setNewEmail(e.target.value)} 
                  required 
                  placeholder="email@empresa.com"
                />
              </div>
              <div className="flex-col gap-2">
                <label className="text-sm font-bold">Senha Inicial</label>
                <input 
                  type="password" 
                  value={newPassword} 
                  onChange={e => setNewPassword(e.target.value)} 
                  required 
                  minLength={8}
                  placeholder="••••••••"
                />
                <p className="text-[10px] text-muted">No mínimo 8 caracteres.</p>
              </div>
              <div className="flex-col gap-2">
                <label className="text-sm font-bold">Nível de Acesso</label>
                <select value={newRole} onChange={e => setNewRole(e.target.value)}>
                  <option value="user">Usuário Comum</option>
                  <option value="admin">Administrador Total</option>
                </select>
              </div>
              <div className="flex gap-2 mt-4">
                <button type="submit" className="btn-primary flex-1">Criar</button>
                <button type="button" onClick={() => setShowCreateForm(false)} className="p-3 rounded-lg border" style={{ borderColor: 'var(--border-color)' }}>Cancelar</button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
