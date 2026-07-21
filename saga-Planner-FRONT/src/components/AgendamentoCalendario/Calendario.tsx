import React, { useEffect, useState, useRef } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AgendamentoResponseDTO, Ordem } from '../../interfaces/agendamento';

export type ModoVisualizacao = 'agendados' | 'pendentes' | 'carga' | 'descarga';

export type ModoVisualizacaoConfig = {
  modo1: ModoVisualizacao;
  modo2: ModoVisualizacao;
  labelModo1: string;
  labelModo2: string;
}

interface MesCalendarioAtributos {
  agendamentos: AgendamentoResponseDTO[];
  ordensPendentes: Ordem[];
  dataAtual: Date;
  modoVisualizacao: ModoVisualizacao;
  onDayClick: (date: Date) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onChangeModo: (modo: ModoVisualizacao) => void;
  modosConfig?: ModoVisualizacaoConfig;
}

const isSameDay = (a: Date, b: Date): boolean => {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
};

export const MonthCalendar: React.FC<MesCalendarioAtributos> = ({
  agendamentos,
  ordensPendentes,
  dataAtual,
  modoVisualizacao,
  onDayClick,
  onPrevMonth,
  onNextMonth,
  onChangeModo,
  modosConfig
}) => {
  const [useCompactLayout, setUseCompactLayout] = useState(false);
  const [cellSize, setCellSize] = useState({ width: '100%', height: '100%' });
  const calendarRef = useRef<HTMLDivElement>(null);
  
  const defaultConfig: ModoVisualizacaoConfig = {
    modo1: 'agendados',
    modo2: 'pendentes',
    labelModo1: 'Agendados',
    labelModo2: 'Pendentes'
  };

  const config = modosConfig || defaultConfig;
  
  useEffect(() => {
    const updateCellSize = () => {
      if (!calendarRef.current) return;
      
      const calendarWidth = calendarRef.current.clientWidth || 0;
      
      if (calendarWidth > 0) {
        const containerHorizontalPadding = 16;
        const gapSize = useCompactLayout ? 4 : 6;
        const gapTotal = gapSize * 6;
        const availableWidth = calendarWidth - containerHorizontalPadding;
        const calculatedCellWidth = Math.floor((availableWidth - gapTotal) / 7);
        
        const finalCellWidth = Math.max(calculatedCellWidth, 25);
        
        const calculatedCellHeight = finalCellWidth < 85 
          ? finalCellWidth * 1.15 
          : finalCellWidth;
          
        setUseCompactLayout(finalCellWidth < 85);
        
        setCellSize({ 
          width: `${finalCellWidth}px`,
          height: `${calculatedCellHeight}px` 
        });
      }
    };
    
    updateCellSize();
    
    const resizeObserver = new ResizeObserver(updateCellSize);
    if (calendarRef.current) {
      resizeObserver.observe(calendarRef.current);
    }
    
    window.addEventListener('resize', updateCellSize);
    
    return () => {
      if (calendarRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        resizeObserver.unobserve(calendarRef.current);
      }
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateCellSize);
    };
  }, [useCompactLayout]);

  const getDaysInMonth = (date: Date): Date[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1));
  };

  const getFirstDayOffset = (date: Date): number => {
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
    return firstDay.getDay();
  };

  const countEventsByType = (date: Date, type: 0 | 1) => {
    if (modoVisualizacao === 'agendados') {
      return agendamentos.filter(ag => {
        const agDate = new Date(ag.data);
        return isSameDay(agDate, date) && ag.idcTipoPedido === type;
      }).length;
    } else if (modoVisualizacao === 'pendentes') {
      return ordensPendentes.filter(ordem => {
        const ordemDate = new Date(ordem.data);
        return isSameDay(ordemDate, date) && ordem.tipoOperacao === type;
      }).length;
    } else if (modoVisualizacao === 'carga') {
      return type === 0 ? agendamentos.filter(ag => {
        const agDate = new Date(ag.data);
        return isSameDay(agDate, date) && ag.idcTipoPedido === 0;
      }).length : 0;
    } else if (modoVisualizacao === 'descarga') {
      return type === 1 ? agendamentos.filter(ag => {
        const agDate = new Date(ag.data);
        return isSameDay(agDate, date) && ag.idcTipoPedido === 1;
      }).length : 0;
    } else {
      return agendamentos.filter(ag => {
        const agDate = new Date(ag.data);
        return isSameDay(agDate, date) && ag.idcTipoPedido === type;
      }).length;
    }
  };

  const days = getDaysInMonth(dataAtual);
  const firstDayOffset = getFirstDayOffset(dataAtual);

  const weekdayLabels = useCompactLayout ? 
    ["D", "S", "T", "Q", "Q", "S", "S"] : 
    ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  return (
    <div
      ref={calendarRef}
      id="calendar-container"
      style={{
        width: '100%',
        maxWidth: '100%',
        margin: '0 auto',
        backgroundColor: '#fff',
        borderRadius: '8px',
        padding: '0 0 8px 0',
        boxSizing: 'border-box',
        overflow: 'hidden'
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          marginBottom: '8px'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
            padding: '0 8px',
          }}
        >
          <button
            onClick={onPrevMonth}
            style={{
              padding: useCompactLayout ? '4px 8px' : '8px 16px',
              backgroundColor: '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: useCompactLayout ? '12px' : '14px',
            }}
          >
            {'<'}
          </button>

          <button
            onClick={() => onChangeModo(config.modo1)}
            style={{
              padding: '6px 12px',
              backgroundColor: modoVisualizacao === config.modo1 ? '#1976d2' : '#e0e0e0',
              color: modoVisualizacao === config.modo1 ? 'white' : '#333',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              width: '25%',
              height: '30px',
              fontSize: '14px',
              marginLeft: '15px',
              fontWeight: modoVisualizacao === config.modo1 ? 'bold' : 'normal',
              boxShadow: modoVisualizacao === config.modo1 ? '0 2px 4px rgba(0,0,0,0.2)' : 'none',
              transition: 'all 0.2s ease'
            }}
          >
            {config.labelModo1}
          </button>

          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: useCompactLayout ? '6px' : '12px',
            minWidth: 0 
          }}>
            <h3 style={{ 
              margin: 0,
              fontSize: useCompactLayout ? '16px' : '18px',
              textTransform: 'capitalize',
              textAlign: 'center',
              flex: 1,
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {format(dataAtual, "MMMM yyyy", { locale: ptBR })}
            </h3>
          </div>

          <button
            onClick={() => onChangeModo(config.modo2)}
            style={{
              padding: '6px 12px',
              backgroundColor: modoVisualizacao === config.modo2 ? '#1976d2' : '#e0e0e0',
              color: modoVisualizacao === config.modo2 ? 'white' : '#333',
              border: 'none',
              borderRadius: '4px',
              width: '25%',
              height: '30px',
              cursor: 'pointer',
              fontSize: '14px',
              textAlign: 'center',
              marginRight: '10px',
              fontWeight: modoVisualizacao === config.modo2 ? 'bold' : 'normal',
              boxShadow: modoVisualizacao === config.modo2 ? '0 2px 4px rgba(0,0,0,0.2)' : 'none',
              transition: 'all 0.2s ease'
            }}
          >
            {config.labelModo2}
          </button>

          <button
            onClick={onNextMonth}
            style={{
              padding: useCompactLayout ? '4px 8px' : '8px 16px',
              backgroundColor: '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: useCompactLayout ? '12px' : '14px',
            }}
          >
            {'>'}
          </button>
        </div>
      </div>
      
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: useCompactLayout ? '4px' : '8px',
          width: '100%',
          boxSizing: 'border-box',
          padding: '0 0 8px 0'
        }}
      >
        {weekdayLabels.map((day, index) => (
          <div
            key={`weekday-${index}`}
            style={{
              textAlign: 'center',
              padding: useCompactLayout ? '4px' : '10px',
              fontWeight: 'bold',
              backgroundColor: '#f5f5f5',
              borderRadius: '4px',
              fontSize: useCompactLayout ? '12px' : '14px',
            }}
          >
            {day}
          </div>
        ))}

        {Array.from({ length: firstDayOffset }).map((_, index) => (
          <div 
            key={`empty-${index}`} 
            style={{ 
              aspectRatio: '1',
              padding: '0',
              backgroundColor: '#f9f9f9',
              borderRadius: '8px',
              minWidth: useCompactLayout ? '25px' : '40px',
              ...cellSize
            }}
          />
        ))}
        
        {days.map((date, index) => {
          const descargaCount = countEventsByType(date, 1);
          const cargaCount = countEventsByType(date, 0);
          const isToday = isSameDay(date, dataAtual);
          
          return (
            <div
              key={`day-${index}`}
              onClick={() => onDayClick(date)}
              style={{
                aspectRatio: '1',
                backgroundColor: isToday ? '#e3f2fd' : '#ffffff',
                borderRadius: '8px',
                padding: useCompactLayout ? '2px' : '6px',
                cursor: 'pointer',
                position: 'relative',
                border: isToday ? '2px solid #1976d2' : '1px solid #e0e0e0',
                display: 'flex',
                flexDirection: 'column',
                minWidth: useCompactLayout ? '24px' : '40px',
                boxSizing: 'border-box',
                ...cellSize
              }}
            >
              <div
                style={{
                  fontSize: useCompactLayout ? '12px' : '14px',
                  color: isToday ? '#1976d2' : '#666',
                  fontWeight: isToday ? 'bold' : 'normal',
                  marginBottom: '2px',
                  height: '16px', 
                }}
              >
                {date.getDate()}
              </div>              
              <div style={{ 
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                height: 'calc(100% - 16px)',
                overflow: 'hidden',
                padding: '0 2px'
              }}>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  justifyContent: 'flex-start',
                  width: '100%',
                  paddingTop: '1px',
                  position: 'relative',
                  height: 'calc(100% - 15px)' 
                }}>
                  {useCompactLayout && (cargaCount > 0 || descargaCount > 0) && (
                    <div style={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'flex-start',
                      gap: '2px',
                      width: '100%',
                      marginTop: '2px',
                      flexWrap: 'wrap'
                    }}>
                      {cargaCount > 0 && (
                        <span style={{
                          color: 'white',
                          backgroundColor: '#4CAF50',
                          borderRadius: '3px',
                          padding: '1px 2px',
                          fontSize: '0.6rem',
                          fontWeight: 'bold',
                          minWidth: '14px',
                          textAlign: 'center',
                          display: 'inline-block'
                        }}>
                          {cargaCount}C
                        </span>
                      )}
                      
                      {descargaCount > 0 && (
                        <span style={{
                          color: 'white',
                          backgroundColor: '#ff4444',
                          borderRadius: '3px',
                          padding: '1px 2px',
                          fontSize: '0.6rem',
                          fontWeight: 'bold',
                          minWidth: '14px',
                          textAlign: 'center',
                          display: 'inline-block'
                        }}>
                          {descargaCount}D
                        </span>
                      )}
                    </div>
                  )}
                  
                  {!useCompactLayout && (cargaCount > 0 || descargaCount > 0) && (
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                      width: '100%',
                      padding: '2px',
                      boxSizing: 'border-box'
                    }}>
                      {cargaCount > 0 && (
                        <div style={{
                          backgroundColor: '#4CAF50',
                          color: 'white',
                          borderRadius: '3px',
                          padding: '1px 2px',
                          fontSize: useCompactLayout ? '0.65rem' : '0.7rem',
                          textAlign: 'center',
                          lineHeight: '1.2',
                          width: '100%',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}>
                          {cargaCount > 99 ? '99+' : cargaCount} Carga{cargaCount > 1 ? 's' : ''}
                        </div>
                      )}
                      
                      {descargaCount > 0 && (
                        <div style={{
                          backgroundColor: '#ff4444',
                          color: 'white',
                          borderRadius: '3px',
                          padding: '1px 2px',
                          fontSize: useCompactLayout ? '0.65rem' : '0.7rem',
                          textAlign: 'center',
                          lineHeight: '1.2',
                          width: '100%',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}>
                          {descargaCount > 99 ? '99+' : descargaCount} {useCompactLayout ? 'Desc.' : 'Descarga'}{descargaCount > 1 ? 's' : ''}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};