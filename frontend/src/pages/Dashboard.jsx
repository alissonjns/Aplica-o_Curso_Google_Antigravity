import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { LogOut, Flame, Star, CheckCircle, Clock, Plus, Trash2, Check, AlertCircle, Calendar, Edit2, X } from 'lucide-react';

const getTargetDate = (dueDate, dueTime) => {
  if (!dueDate) return null;
  const targetString = dueTime ? `${dueDate}T${dueTime}:00` : `${dueDate}T23:59:59`;
  // O formato ISO sem o Z no final força o navegador a ler como horário LOCAL (Fuso do usuário)
  return new Date(targetString);
};

function CountdownTimer({ targetDate }) {
  const [timeLeft, setTimeLeft] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);

  useEffect(() => {
    if (!targetDate) return;
    
    const calculateTimeLeft = () => {
      const now = new Date();
      const difference = targetDate - now;

      if (difference <= 0) {
        setTimeLeft('Prazo esgotado');
        setIsUrgent(true);
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);

      if (days > 0) {
        setTimeLeft(`Faltam ${days}d ${hours}h`);
        setIsUrgent(days <= 1);
      } else {
        setTimeLeft(`Faltam ${hours}h ${minutes}m`);
        setIsUrgent(true);
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 60000);

    return () => clearInterval(timer);
  }, [targetDate]);

  if (!targetDate) return null;

  return (
    <span className="text-xs font-bold flex items-center gap-1" style={{ color: isUrgent ? 'var(--accent-danger)' : 'var(--text-muted)' }}>
      <Clock size={12} />
      {timeLeft}
    </span>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, concluidas: 0, pendentes: 0, atrasadas: 0, points: 0, streak: 0 });
  const [tasks, setTasks] = useState([]);
  
  // Relógio global para atualizar as badges ao vivo
  const [now, setNow] = useState(new Date());
  
  // Criação
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('Media');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [newTaskDueTime, setNewTaskDueTime] = useState('');
  
  // Edição
  const [editingTask, setEditingTask] = useState(null);
  const [animatedTaskId, setAnimatedTaskId] = useState(null);

  useEffect(() => {
    const ticker = setInterval(() => setNow(new Date()), 30000); // Atualiza a página a cada 30s
    return () => clearInterval(ticker);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const statsRes = await api.get('/stats');
      setStats(statsRes.data);
      
      const tasksRes = await api.get('/tasks');
      setTasks(tasksRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle) return;
    try {
      await api.post('/tasks', { 
        title: newTaskTitle, 
        priority: newTaskPriority,
        due_date: newTaskDueDate || null,
        due_time: newTaskDueTime || null
      });
      setNewTaskTitle('');
      setNewTaskDueDate('');
      setNewTaskDueTime('');
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditTask = async (e) => {
    e.preventDefault();
    if (!editingTask.title) return;
    try {
      await api.patch(`/tasks/${editingTask.id}/edit`, { 
        title: editingTask.title, 
        priority: editingTask.priority,
        due_date: editingTask.due_date || null,
        due_time: editingTask.due_time || null
      });
      setEditingTask(null);
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCompleteTask = async (taskId) => {
    try {
      setAnimatedTaskId(taskId);
      const res = await api.patch(`/tasks/${taskId}/complete`);
      
      setStats(prev => ({
        ...prev,
        points: res.data.totalPoints,
        streak: res.data.currentStreak,
        concluidas: prev.concluidas + 1,
        pendentes: prev.pendentes - 1
      }));
      
      setTimeout(() => {
        setAnimatedTaskId(null);
        fetchDashboardData();
      }, 500); 

    } catch (err) {
      console.error(err);
      setAnimatedTaskId(null);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if(!window.confirm("Deseja realmente excluir essa tarefa?")) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const pendingTasks = tasks.filter(t => t.status !== 'Concluida');
  const completedTasks = tasks.filter(t => t.status === 'Concluida');

  const tarefasVencendoHoje = pendingTasks.filter(t => {
    if (!t.due_date) return false;
    const targetDate = getTargetDate(t.due_date, t.due_time);
    return targetDate && targetDate.toLocaleDateString() === now.toLocaleDateString() && targetDate > now;
  });

  return (
    <div className="container" style={{ margin: 0, maxWidth: '100%', padding: 0, position: 'relative' }}>
      
      {/* Modal de Edição */}
      {editingTask && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card" style={{ width: '400px', animation: 'pop 0.3s ease-out' }}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Editar Tarefa</h2>
              <button onClick={() => setEditingTask(null)}><X size={20} color="var(--text-muted)"/></button>
            </div>
            <form onSubmit={handleEditTask} className="flex-col gap-4">
              <div className="flex-col gap-2">
                <label className="text-sm text-muted">Título</label>
                <input 
                  type="text" 
                  value={editingTask.title}
                  onChange={(e) => setEditingTask({...editingTask, title: e.target.value})}
                  required
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-col gap-2 flex-1">
                  <label className="text-sm text-muted">Data</label>
                  <input 
                    type="date"
                    value={editingTask.due_date || ''}
                    onChange={(e) => setEditingTask({...editingTask, due_date: e.target.value})}
                  />
                </div>
                <div className="flex-col gap-2 flex-1">
                  <label className="text-sm text-muted">Hora (Opcional)</label>
                  <input 
                    type="time"
                    value={editingTask.due_time || ''}
                    onChange={(e) => setEditingTask({...editingTask, due_time: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex-col gap-2">
                <label className="text-sm text-muted">Prioridade</label>
                <select value={editingTask.priority} onChange={(e) => setEditingTask({...editingTask, priority: e.target.value})}>
                  <option value="Baixa">Baixa Prioridade</option>
                  <option value="Media">Média Prioridade</option>
                  <option value="Alta">Alta Prioridade</option>
                </select>
              </div>
              <button type="submit" className="btn-primary mt-2">Salvar Alterações</button>
            </form>
          </div>
        </div>
      )}

      {/* Banner de Alertas */}
      {tarefasVencendoHoje.length > 0 && (
        <div className="mb-6 p-4 rounded-lg flex items-center gap-3" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--accent-danger)' }}>
          <AlertCircle color="var(--accent-danger)" className="streak-animate" />
          <div>
            <h3 className="font-bold" style={{ color: 'var(--accent-danger)' }}>Atenção!</h3>
            <p className="text-sm">Você tem {tarefasVencendoHoje.length} tarefa(s) vencendo hoje.</p>
          </div>
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl">Visão Geral</h1>
        <p className="text-muted">Acompanhe seu progresso de hoje.</p>
      </div>

      {/* Gamification Stats */}
      <div className="flex gap-4 mb-8" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <div className="card flex-col items-center justify-center gap-2 streak-animate" style={{ borderColor: 'var(--accent-warning)' }}>
          <Flame size={40} color="var(--accent-warning)" />
          <h2 className="text-4xl">{stats.streak} Dias</h2>
          <p className="text-muted">Ofensiva Atual</p>
        </div>

        <div className="card flex-col items-center justify-center gap-2">
          <Star size={40} color="var(--accent-primary)" />
          <h2 className="text-4xl">{stats.points} XP</h2>
          <p className="text-muted">Produtividade</p>
        </div>

        <div className="card flex-col items-center justify-center gap-2">
          <CheckCircle size={40} color="var(--accent-success)" />
          <h2 className="text-4xl">{stats.concluidas}</h2>
          <p className="text-muted">Tarefas Feitas</p>
        </div>

        <div className="card flex-col items-center justify-center gap-2" style={{ borderColor: stats.atrasadas > 0 ? 'var(--accent-danger)' : 'var(--border-color)' }}>
          <Clock size={40} color={stats.atrasadas > 0 ? 'var(--accent-danger)' : 'var(--text-muted)'} />
          <h2 className="text-4xl" style={{ color: stats.atrasadas > 0 ? 'var(--accent-danger)' : 'inherit' }}>
            {stats.atrasadas}
          </h2>
          <p className="text-muted">Atrasadas</p>
        </div>
      </div>

      {/* Criação de Tarefas */}
      <div className="card mb-8">
        <h2 className="text-xl mb-4">Nova Tarefa</h2>
        <form onSubmit={handleCreateTask} className="flex gap-4" style={{ flexWrap: 'wrap' }}>
          <input 
            type="text" 
            placeholder="O que você precisa fazer?" 
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            className="flex-1"
            style={{ minWidth: '200px' }}
          />
          <div className="flex gap-2">
            <input 
              type="date"
              value={newTaskDueDate}
              onChange={(e) => setNewTaskDueDate(e.target.value)}
              title="Data Limite"
            />
            <input 
              type="time"
              value={newTaskDueTime}
              onChange={(e) => setNewTaskDueTime(e.target.value)}
              title="Hora Limite (Opcional)"
            />
          </div>
          <select value={newTaskPriority} onChange={(e) => setNewTaskPriority(e.target.value)}>
            <option value="Baixa">Baixa Prioridade</option>
            <option value="Media">Média Prioridade</option>
            <option value="Alta">Alta Prioridade</option>
          </select>
          <button type="submit" className="btn-primary flex items-center gap-2">
            <Plus size={18} /> Criar
          </button>
        </form>
      </div>

      <div className="flex gap-8" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
        {/* Tarefas Pendentes */}
        <div className="flex-col gap-4">
          <h2 className="text-2xl mb-2 flex items-center gap-2">
            Pendentes <span className="badge badge-alta" style={{fontSize: '0.8rem'}}>{pendingTasks.length}</span>
          </h2>
          {pendingTasks.length === 0 && <p className="text-muted">Nada pendente! 🎉</p>}
          
          {pendingTasks.map(task => {
            const targetDate = getTargetDate(task.due_date, task.due_time);
            const isLate = targetDate ? targetDate < now : false;
            const isToday = targetDate ? targetDate.toLocaleDateString() === now.toLocaleDateString() : false;

            return (
              <div 
                key={task.id} 
                className="card flex justify-between items-center" 
                style={{ 
                  padding: '1rem',
                  transform: animatedTaskId === task.id ? 'scale(1.02)' : 'scale(1)',
                  transition: 'all 0.3s ease',
                  backgroundColor: animatedTaskId === task.id ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-card)',
                  borderLeft: isLate ? '4px solid var(--accent-danger)' : isToday ? '4px solid var(--accent-warning)' : '1px solid var(--border-color)'
                }}
              >
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => handleCompleteTask(task.id)}
                    style={{
                      width: '24px', height: '24px', borderRadius: '50%',
                      border: '2px solid var(--border-color)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', cursor: 'pointer'
                    }}
                  >
                  </button>
                  <div>
                    <h3>{task.title}</h3>
                    <div className="flex gap-3 mt-2 items-center flex-wrap">
                      <span className={`badge badge-${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                      
                      {isLate ? (
                        <span className="badge badge-alta flex items-center gap-1">
                          <AlertCircle size={12} /> Atrasada
                        </span>
                      ) : (
                        <span className="badge flex items-center gap-1" style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-primary)' }}>
                          Pendente
                        </span>
                      )}

                      {targetDate && (
                        <CountdownTimer targetDate={targetDate} />
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setEditingTask(task)}
                    className="p-2 text-[var(--text-muted)] hover:text-white transition-colors"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDeleteTask(task.id)}
                    className="p-2 text-[var(--text-muted)] hover:text-[var(--accent-danger)] transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tarefas Concluídas */}
        <div className="flex-col gap-4">
          <h2 className="text-2xl mb-2 flex items-center gap-2">
            Concluídas <span className="badge badge-baixa" style={{fontSize: '0.8rem'}}>{completedTasks.length}</span>
          </h2>
          {completedTasks.length === 0 && <p className="text-muted">Você ainda não concluiu tarefas hoje.</p>}
          
          {completedTasks.map(task => (
            <div 
              key={task.id} 
              className="card flex justify-between items-center" 
              style={{ 
                padding: '1rem',
                opacity: 0.6,
                backgroundColor: 'rgba(16, 185, 129, 0.05)',
                borderLeft: '4px solid var(--accent-success)'
              }}
            >
              <div className="flex items-center gap-4">
                <div style={{
                    width: '24px', height: '24px', borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    backgroundColor: 'var(--accent-success)',
                    color: '#fff'
                  }}>
                  <Check size={14} />
                </div>
                <div>
                  <h3 style={{ textDecoration: 'line-through' }}>{task.title}</h3>
                  <div className="flex gap-3 mt-2 items-center">
                    <span className={`badge badge-${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => handleDeleteTask(task.id)}
                className="p-2 text-[var(--text-muted)] hover:text-[var(--accent-danger)] transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
