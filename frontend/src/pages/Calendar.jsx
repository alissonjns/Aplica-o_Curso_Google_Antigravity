import React, { useEffect, useState } from 'react';
import api from '../api/client';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Check, Clock, AlertCircle } from 'lucide-react';

export default function Calendar() {
  const [tasks, setTasks] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    api.get('/tasks').then(res => setTasks(res.data)).catch(console.error);
  }, []);

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  // Gerar dias para o grid
  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(null); // Dias vazios antes do dia 1
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), i));
  }

  // Agrupar tarefas selecionadas
  const selectedDateStr = selectedDate.toISOString().split('T')[0];
  const selectedTasks = tasks.filter(t => t.due_date === selectedDateStr);

  const getTaskDots = (date) => {
    if (!date) return null;
    const dateStr = date.toISOString().split('T')[0];
    const dayTasks = tasks.filter(t => t.due_date === dateStr);
    
    if (dayTasks.length === 0) return null;
    
    return (
      <div className="flex gap-1 mt-1 justify-center flex-wrap">
        {dayTasks.slice(0, 3).map((t, i) => (
          <span 
            key={i} 
            style={{ 
              width: '6px', height: '6px', borderRadius: '50%', 
              backgroundColor: t.status === 'Concluida' ? 'var(--accent-success)' : 
                               t.priority === 'Alta' ? 'var(--accent-danger)' : 
                               t.priority === 'Media' ? 'var(--accent-warning)' : 'var(--accent-primary)'
            }}
          />
        ))}
        {dayTasks.length > 3 && <span className="text-[10px] text-muted">+{dayTasks.length - 3}</span>}
      </div>
    );
  };

  return (
    <div className="container" style={{ margin: 0, maxWidth: '100%', padding: 0 }}>
      <header className="mb-8">
        <h1 className="text-3xl flex items-center gap-3">
          <CalendarIcon color="var(--accent-primary)" />
          Calendário
        </h1>
        <p className="text-muted">Gerencie suas tarefas mensalmente.</p>
      </header>
      
      <div className="flex gap-6 items-start" style={{ display: 'flex', flexWrap: 'wrap' }}>
        
        {/* Grid do Calendário */}
        <div className="card flex-2" style={{ flex: '2 1 500px', padding: '1.5rem' }}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
            <div className="flex gap-2">
              <button onClick={prevMonth} className="p-2 rounded-lg bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] transition-colors">
                <ChevronLeft size={20} />
              </button>
              <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 text-sm rounded-lg bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] transition-colors">
                Hoje
              </button>
              <button onClick={nextMonth} className="p-2 rounded-lg bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] transition-colors">
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
            {weekDays.map(d => (
              <div key={d} className="text-center text-xs font-bold text-muted uppercase tracking-wider">{d}</div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem' }}>
            {days.map((date, index) => {
              if (!date) return <div key={`empty-${index}`} style={{ minHeight: '80px', backgroundColor: 'rgba(255,255,255,0.01)', borderRadius: '8px' }} />;
              
              const isSelected = date.toISOString().split('T')[0] === selectedDate.toISOString().split('T')[0];
              const isToday = date.toISOString().split('T')[0] === new Date().toISOString().split('T')[0];

              return (
                <div 
                  key={date.toISOString()}
                  onClick={() => setSelectedDate(date)}
                  style={{ 
                    minHeight: '80px', 
                    padding: '0.5rem', 
                    borderRadius: '8px',
                    cursor: 'pointer',
                    border: isSelected ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                    backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.1)' : 'var(--bg-dark)',
                    transition: 'all 0.2s ease'
                  }}
                  className="hover:border-[var(--text-muted)]"
                >
                  <div className={`text-sm font-bold w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-[var(--accent-primary)] text-white' : 'text-[var(--text-muted)]'}`}>
                    {date.getDate()}
                  </div>
                  {getTaskDots(date)}
                </div>
              );
            })}
          </div>
        </div>

        {/* Detalhes do Dia Selecionado */}
        <div className="card flex-1" style={{ flex: '1 1 300px', position: 'sticky', top: '2rem' }}>
          <h2 className="text-xl mb-6 border-b border-[var(--border-color)] pb-4 flex items-center gap-2">
            Tarefas do Dia
            <span className="text-sm text-muted font-normal ml-auto">
              {selectedDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
            </span>
          </h2>
          
          <div className="flex-col gap-4">
            {selectedTasks.length === 0 ? (
              <p className="text-muted text-center py-8">Nenhuma tarefa para este dia.</p>
            ) : (
              selectedTasks.map(task => (
                <div 
                  key={task.id} 
                  style={{ 
                    padding: '1rem', 
                    borderRadius: '8px', 
                    backgroundColor: 'var(--bg-dark)', 
                    borderLeft: `3px solid ${task.status === 'Concluida' ? 'var(--accent-success)' : 'var(--accent-primary)'}`,
                    opacity: task.status === 'Concluida' ? 0.6 : 1
                  }}
                >
                  <h3 className="font-bold text-sm mb-2" style={{ textDecoration: task.status === 'Concluida' ? 'line-through' : 'none' }}>
                    {task.title}
                  </h3>
                  <div className="flex gap-2 items-center flex-wrap">
                    {task.due_time && (
                      <span className="text-xs flex items-center gap-1 text-muted">
                        <Clock size={12} /> {task.due_time}
                      </span>
                    )}
                    <span className={`badge badge-${task.priority.toLowerCase()}`} style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>
                      {task.priority}
                    </span>
                    {task.status === 'Concluida' && (
                      <span className="text-[var(--accent-success)] ml-auto"><Check size={14}/></span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
