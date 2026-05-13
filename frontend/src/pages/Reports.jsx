import React, { useEffect, useState } from 'react';
import api from '../api/client';
import { BarChart3, TrendingUp, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

export default function Reports() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ points: 0, streak: 0 });

  useEffect(() => {
    api.get('/tasks').then(res => setTasks(res.data)).catch(console.error);
    api.get('/stats').then(res => setStats(res.data)).catch(console.error);
  }, []);

  // Análise dos últimos 7 dias
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    last7Days.push(d.toISOString().split('T')[0]);
  }

  // Contagem de tarefas por dia
  const chartData = last7Days.map(dateStr => {
    const dayTasks = tasks.filter(t => t.due_date === dateStr);
    const completed = dayTasks.filter(t => t.status === 'Concluida').length;
    const pending = dayTasks.filter(t => t.status !== 'Concluida').length;
    
    // Formatar data curta (ex: 15/08)
    const [year, month, day] = dateStr.split('-');
    
    return {
      dateStr,
      label: `${day}/${month}`,
      completed,
      pending,
      total: completed + pending
    };
  });

  const maxTasksInADay = Math.max(...chartData.map(d => d.total), 1); // evita divisão por zero

  // Estatísticas Globais
  const totalConcluidas = tasks.filter(t => t.status === 'Concluida').length;
  const totalAtrasadas = tasks.filter(t => t.status !== 'Concluida' && t.due_date && t.due_date < new Date().toISOString().split('T')[0]).length;
  const taxaSucesso = tasks.length > 0 ? Math.round((totalConcluidas / tasks.length) * 100) : 0;

  return (
    <div className="container" style={{ margin: 0, maxWidth: '100%', padding: 0 }}>
      <header className="mb-8">
        <h1 className="text-3xl flex items-center gap-3">
          <BarChart3 color="var(--accent-warning)" />
          Relatórios
        </h1>
        <p className="text-muted">Acompanhe seu desempenho e taxa de conclusão.</p>
      </header>
      
      {/* Resumo Rápido */}
      <div className="flex gap-4 mb-8" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <div className="card flex items-center gap-4">
          <div className="p-3 rounded-full" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
            <CheckCircle size={28} color="var(--accent-success)" />
          </div>
          <div>
            <p className="text-xs text-muted uppercase font-bold">Tarefas Concluídas</p>
            <h2 className="text-2xl">{totalConcluidas}</h2>
          </div>
        </div>
        
        <div className="card flex items-center gap-4">
          <div className="p-3 rounded-full" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}>
            <TrendingUp size={28} color="#3b82f6" />
          </div>
          <div>
            <p className="text-xs text-muted uppercase font-bold">Taxa de Sucesso</p>
            <h2 className="text-2xl">{taxaSucesso}%</h2>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="p-3 rounded-full" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)' }}>
            <AlertTriangle size={28} color="var(--accent-danger)" />
          </div>
          <div>
            <p className="text-xs text-muted uppercase font-bold">Tarefas Atrasadas</p>
            <h2 className="text-2xl">{totalAtrasadas}</h2>
          </div>
        </div>
      </div>

      {/* Gráfico de Barras CSS Puro */}
      <div className="card">
        <h2 className="text-xl mb-6">Produtividade dos Últimos 7 Dias</h2>
        
        <div className="flex items-end justify-between gap-2 h-64 mt-8 px-4" style={{ borderBottom: '2px solid var(--border-color)', position: 'relative' }}>
          {/* Linhas de Grade de Fundo */}
          <div style={{ position: 'absolute', width: '100%', height: '50%', borderTop: '1px dashed rgba(255,255,255,0.05)', left: 0, zIndex: 0 }} />
          <div style={{ position: 'absolute', width: '100%', height: '100%', borderTop: '1px dashed rgba(255,255,255,0.05)', left: 0, zIndex: 0 }} />
          
          {chartData.map((data, index) => {
            const completedHeight = (data.completed / maxTasksInADay) * 100;
            const pendingHeight = (data.pending / maxTasksInADay) * 100;

            return (
              <div key={index} className="flex-col items-center flex-1" style={{ zIndex: 1 }}>
                <div className="w-full max-w-[40px] flex-col justify-end items-center mx-auto" style={{ height: '200px', display: 'flex' }}>
                  {data.total > 0 && (
                    <span className="text-[10px] text-muted mb-1 font-bold">{data.total}</span>
                  )}
                  {/* Barra Pendente (Empilhada no topo) */}
                  {data.pending > 0 && (
                    <div 
                      style={{ 
                        height: `${pendingHeight}%`, 
                        width: '100%', 
                        backgroundColor: 'rgba(255,255,255,0.1)',
                        borderTopLeftRadius: '4px',
                        borderTopRightRadius: '4px',
                        borderBottomLeftRadius: data.completed === 0 ? '4px' : '0',
                        borderBottomRightRadius: data.completed === 0 ? '4px' : '0',
                        transition: 'height 0.5s ease'
                      }} 
                      title={`${data.pending} Pendentes`}
                    />
                  )}
                  {/* Barra Concluída */}
                  {data.completed > 0 && (
                    <div 
                      style={{ 
                        height: `${completedHeight}%`, 
                        width: '100%', 
                        backgroundColor: 'var(--accent-success)',
                        borderTopLeftRadius: data.pending === 0 ? '4px' : '0',
                        borderTopRightRadius: data.pending === 0 ? '4px' : '0',
                        borderBottomLeftRadius: '4px',
                        borderBottomRightRadius: '4px',
                        transition: 'height 0.5s ease'
                      }}
                      title={`${data.completed} Concluídas`}
                    />
                  )}
                </div>
                <div className="text-xs text-muted mt-2 font-bold">{data.label}</div>
              </div>
            );
          })}
        </div>
        
        <div className="flex gap-6 justify-center mt-6 text-sm">
          <div className="flex items-center gap-2">
            <span style={{ width: '12px', height: '12px', backgroundColor: 'var(--accent-success)', borderRadius: '2px' }}></span>
            <span className="text-muted">Concluídas</span>
          </div>
          <div className="flex items-center gap-2">
            <span style={{ width: '12px', height: '12px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '2px' }}></span>
            <span className="text-muted">Pendentes</span>
          </div>
        </div>
      </div>
    </div>
  );
}
