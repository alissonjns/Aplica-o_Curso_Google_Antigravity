import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, CalendarDays, Trophy, BarChart3, Users, LogOut } from 'lucide-react';

export default function Sidebar() {
  const { user, logout } = useAuth();

  const getNavLinkClass = ({ isActive }) => {
    return `flex items-center gap-3 p-3 rounded-lg transition-colors ${
      isActive ? 'bg-[var(--accent-primary)] text-white' : 'text-[var(--text-muted)] hover:bg-[var(--bg-card-hover)] hover:text-white'
    }`;
  };

  return (
    <aside className="sidebar flex-col justify-between" style={{
      width: '260px',
      backgroundColor: 'var(--bg-card)',
      borderRight: '1px solid var(--border-color)',
      height: '100vh',
      padding: '1.5rem',
      position: 'fixed',
      left: 0,
      top: 0
    }}>
      <div>
        <div className="mb-8 px-3">
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Trophy size={24} color="var(--accent-primary)" />
            TaskHero
          </h1>
        </div>

        <nav className="flex-col gap-2">
          <NavLink to="/" className={getNavLinkClass} end>
            <LayoutDashboard size={20} />
            <span>Meu Painel</span>
          </NavLink>
          
          <NavLink to="/calendar" className={getNavLinkClass}>
            <CalendarDays size={20} />
            <span>Calendário</span>
          </NavLink>

          <NavLink to="/achievements" className={getNavLinkClass}>
            <Trophy size={20} />
            <span>Conquistas</span>
          </NavLink>

          <NavLink to="/reports" className={getNavLinkClass}>
            <BarChart3 size={20} />
            <span>Relatórios</span>
          </NavLink>

          {user && user.role === 'admin' && (
            <>
              <div className="my-4 border-t border-[var(--border-color)]"></div>
              <NavLink to="/admin" className={getNavLinkClass}>
                <Users size={20} />
                <span>Administração</span>
              </NavLink>
            </>
          )}
        </nav>
      </div>

      <div className="mt-auto pt-4 border-t border-[var(--border-color)]">
        <div className="flex items-center justify-between px-3">
          <div className="flex-col">
            <span className="text-sm font-bold text-white">{user?.email.split('@')[0]}</span>
            <span className="text-xs text-[var(--text-muted)]">{user?.role === 'admin' ? 'Administrador' : 'Usuário'}</span>
          </div>
          <button onClick={logout} className="text-[var(--text-muted)] hover:text-[var(--accent-danger)] transition-colors">
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </aside>
  );
}
