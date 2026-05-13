import React, { useEffect, useState } from 'react';
import api from '../api/client';
import { Trophy, Shield, Star, Zap, Target, Lock } from 'lucide-react';

export default function Achievements() {
  const [stats, setStats] = useState({ points: 0, streak: 0 });

  useEffect(() => {
    api.get('/stats').then(res => setStats(res.data)).catch(console.error);
  }, []);

  const achievementsList = [
    { id: 1, name: "Primeiros Passos", desc: "Ganhe seus primeiros 10 XP", reqPoints: 10, reqStreak: 0, icon: Star, color: "#10b981" },
    { id: 2, name: "Consistência I", desc: "Mantenha uma ofensiva de 3 dias", reqPoints: 0, reqStreak: 3, icon: Zap, color: "#f59e0b" },
    { id: 3, name: "Produtivo", desc: "Alcance 100 XP", reqPoints: 100, reqStreak: 0, icon: Target, color: "#6366f1" },
    { id: 4, name: "Consistência II", desc: "Mantenha uma ofensiva de 7 dias", reqPoints: 0, reqStreak: 7, icon: Shield, color: "#ef4444" },
    { id: 5, name: "Mestre das Tarefas", desc: "Alcance 500 XP", reqPoints: 500, reqStreak: 0, icon: Trophy, color: "#8b5cf6" },
  ];

  return (
    <div className="container" style={{ margin: 0, maxWidth: '100%', padding: 0 }}>
      <header className="mb-8">
        <h1 className="text-3xl">Conquistas & Gamificação</h1>
        <p className="text-muted">Desbloqueie troféus completando tarefas e mantendo sua ofensiva.</p>
      </header>
      
      <div className="flex gap-4 mb-8">
        <div className="card flex items-center gap-4 flex-1">
          <Star size={32} color="var(--accent-primary)" />
          <div>
            <p className="text-muted uppercase text-xs font-bold">XP Atual</p>
            <h2 className="text-2xl">{stats.points}</h2>
          </div>
        </div>
        <div className="card flex items-center gap-4 flex-1">
          <Zap size={32} color="var(--accent-warning)" />
          <div>
            <p className="text-muted uppercase text-xs font-bold">Ofensiva (Streak)</p>
            <h2 className="text-2xl">{stats.streak} Dias</h2>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {achievementsList.map(ach => {
          const isUnlocked = stats.points >= ach.reqPoints && stats.streak >= ach.reqStreak;
          const Icon = isUnlocked ? ach.icon : Lock;
          
          return (
            <div key={ach.id} className="card flex items-center gap-4" style={{ 
              opacity: isUnlocked ? 1 : 0.5,
              border: isUnlocked ? `1px solid ${ach.color}` : '1px solid var(--border-color)',
              transform: isUnlocked ? 'scale(1)' : 'scale(0.98)',
              transition: 'all 0.3s'
            }}>
              <div className="p-4 rounded-full" style={{ backgroundColor: isUnlocked ? `${ach.color}20` : 'var(--bg-dark)' }}>
                <Icon size={32} color={isUnlocked ? ach.color : 'var(--text-muted)'} />
              </div>
              <div>
                <h3 className="font-bold mb-1" style={{ color: isUnlocked ? ach.color : 'var(--text-muted)' }}>{ach.name}</h3>
                <p className="text-xs text-muted leading-tight">{ach.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
