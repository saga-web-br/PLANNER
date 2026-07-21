/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState, useRef, useCallback } from "react";
import { format, getHours } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceArea,
} from "recharts";
import { AgendamentoResponseDTO, Ordem } from "../../interfaces/agendamento";
import { ISite } from "../../interfaces/site";

export type ModoVisualizacao =
  | "agendados"
  | "pendentes"
  | "carga"
  | "descarga"
  | "todos";

export interface ModoConfig {
  key: ModoVisualizacao;
  label: string;
  cor?: string;
}

export interface DadosGrafico {
  hora: string;
  quantidade: number;
  carga: number;
  descarga: number;
  isAvailable: boolean;
  isLunch: boolean;
  [key: string]: any;
}

export interface CalendarioComGraficoProps {
  agendamentos: AgendamentoResponseDTO[];
  ordensPendentes?: Ordem[];
  dataAtual: Date;
  modoVisualizacao: ModoVisualizacao;
  onDayClick: (date: Date) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onChangeModo?: (modo: ModoVisualizacao) => void;
  onGraficoClick?: (data: any) => void;
  modos?: ModoConfig[];
  mostrarSeletorModo?: boolean;
  mostrarGrafico?: boolean;
  tituloGrafico?: string;
  dadosGraficoCustomizados?: DadosGrafico[];
  configuracaoBarras?: {
    carga?: { nome: string; cor: string };
    descarga?: { nome: string; cor: string };
    customizadas?: Array<{
      dataKey: string;
      nome: string;
      cor: string;
      visivel?: boolean;
    }>;
  };
  siteInfo?: ISite | null;
  className?: string;
  style?: React.CSSProperties;
  compacto?: boolean;
}

const isSameDay_local = (a: Date, b: Date): boolean => {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
};

const parseHour = (timeStr: string | undefined | null): number | null => {
  if (!timeStr) return null;
  const parts = timeStr.split(":");
  if (parts.length > 0) {
    const hour = parseInt(parts[0], 10);
    return isNaN(hour) ? null : hour;
  }
  return null;
};

export const CalendarioComGrafico: React.FC<CalendarioComGraficoProps> = ({
  agendamentos,
  ordensPendentes = [],
  dataAtual,
  modoVisualizacao,
  onDayClick,
  onPrevMonth,
  onNextMonth,
  onChangeModo,
  onGraficoClick,
  modos,
  mostrarSeletorModo = true,
  mostrarGrafico = true,
  tituloGrafico,
  dadosGraficoCustomizados,
  configuracaoBarras,
  siteInfo,
  className = "",
  style = {},
  compacto = false,
}) => {
  const [useCompactLayout, setUseCompactLayout] = useState(compacto);
  const [cellSize, setCellSize] = useState({ width: "100%", height: "100%" });
  const [dadosGrafico, setDadosGrafico] = useState<DadosGrafico[]>([]);
  const [unavailableAreas, setUnavailableAreas] = useState<any[]>([]);
  const calendarRef = useRef<HTMLDivElement>(null);

  const modosDefault: ModoConfig[] = [
    { key: "agendados", label: "Agendados", cor: "#1976d2" },
    { key: "pendentes", label: "Pendentes", cor: "#ff9800" },
  ];

  const modosConfiguracao = modos || modosDefault;

  const configBarrasDefault = {
    carga: { nome: "Cargas", cor: "#4CAF50" },
    descarga: { nome: "Descargas", cor: "#FF5252" },
    ...configuracaoBarras,
  };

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
        const calculatedCellHeight =
          finalCellWidth < 85 ? finalCellWidth * 1.15 : finalCellWidth;
        setUseCompactLayout(finalCellWidth < 85 || compacto);
        setCellSize({
          width: `${finalCellWidth}px`,
          height: `${calculatedCellHeight}px`,
        });
      }
    };
    updateCellSize();
    const resizeObserver = new ResizeObserver(updateCellSize);
    if (calendarRef.current) {
      resizeObserver.observe(calendarRef.current);
    }
    window.addEventListener("resize", updateCellSize);
    return () => {
      if (calendarRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        resizeObserver.unobserve(calendarRef.current);
      }
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateCellSize);
    };
  }, [useCompactLayout, compacto]);

  const gerarDadosGrafico = useCallback(() => {
    if (dadosGraficoCustomizados) {
      return { dados: dadosGraficoCustomizados, areas: [] };
    }

    const horaInicio = parseHour(siteInfo?.horaInicioOperacao);
    const horaFim = parseHour(siteInfo?.horaFimOperacao);
    const almocoInicio = parseHour(siteInfo?.horaInicioAlmoco);
    const almocoFim = parseHour(siteInfo?.horaFimAlmoco);

    const newUnavailableAreas: any[] = [];

    if (horaInicio !== null && horaFim !== null) {
      if (horaInicio > 0) {
        newUnavailableAreas.push({
          yAxisId: "0",
          fill: "rgba(100, 100, 100, 0.1)",
          x1: -0.5,
          x2: horaInicio - 0.5,
        });
      }
      if (horaFim < 24) {
        newUnavailableAreas.push({
          yAxisId: "0",
          fill: "rgba(100, 100, 100, 0.1)",
          x1: horaFim - 0.5,
          x2: 23.5,
        });
      }
    }

    if (almocoInicio !== null && almocoFim !== null) {
      newUnavailableAreas.push({
        yAxisId: "0",
        fill: "rgba(255, 193, 7, 0.2)",
        x1: almocoInicio - 0.5,
        x2: almocoFim - 0.5,
        label: {
          value: "Almoço",
          fill: "#ffa000",
          position: "insideTop",
          fontSize: 10,
        },
      });
    }

    const horasData: DadosGrafico[] = Array.from({ length: 24 }, (_, i) => {
      const horaAtual = i;
      let isAvailable = true;
      let isLunch = false;

      if (horaInicio !== null && horaFim !== null) {
        if (horaInicio <= horaFim) {
          if (horaAtual < horaInicio || horaAtual >= horaFim) {
            isAvailable = false;
          }
        } else {
          if (horaAtual >= horaFim && horaAtual < horaInicio) {
            isAvailable = false;
          }
        }
      }

      if (almocoInicio !== null && almocoFim !== null) {
        if (almocoInicio <= almocoFim) {
          if (horaAtual >= almocoInicio && horaAtual < almocoFim) {
            isAvailable = false;
            isLunch = true;
          }
        } else {
          if (horaAtual >= almocoInicio || horaAtual < almocoFim) {
            isAvailable = false;
            isLunch = true;
          }
        }
      }

      return {
        hora: `${horaAtual}:00`,
        quantidade: 0,
        carga: 0,
        descarga: 0,
        isAvailable,
        isLunch,
      };
    });

    agendamentos.forEach((agendamento) => {
      const agendamentoDate = new Date(agendamento.data);
      if (isSameDay_local(agendamentoDate, dataAtual)) {
        const hora = getHours(agendamentoDate);
        if (hora >= 0 && hora < 24) {
          horasData[hora].quantidade += 1;
          if (agendamento.idcTipoPedido === 1) {
            horasData[hora].carga += 1;
          } else {
            horasData[hora].descarga += 1;
          }
        }
      }
    });

    return { dados: horasData, areas: newUnavailableAreas };
  }, [agendamentos, dataAtual, dadosGraficoCustomizados, siteInfo]);

  useEffect(() => {
    const { dados, areas } = gerarDadosGrafico();
    setDadosGrafico(dados);
    setUnavailableAreas(areas);
  }, [gerarDadosGrafico]);

  const getDaysInMonth = (date: Date): Date[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return Array.from(
      { length: daysInMonth },
      (_, i) => new Date(year, month, i + 1)
    );
  };

  const getFirstDayOffset = (date: Date): number => {
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
    return firstDay.getDay();
  };

  const countEventsByType = (date: Date, type: number) => {
    if (modoVisualizacao === "agendados" || modoVisualizacao === "todos") {
      return agendamentos.filter((ag) => {
        const agDate = new Date(ag.data);
        return isSameDay_local(agDate, date) && ag.idcTipoPedido === type;
      }).length;
    } else if (modoVisualizacao === "pendentes") {
      return ordensPendentes.filter((ordem) => {
        const ordemDate = new Date(ordem.data);
        return isSameDay_local(ordemDate, date) && ordem.tipoOperacao === type;
      }).length;
    } else if (modoVisualizacao === "carga") {
      return type === 1
        ? agendamentos.filter((ag) => {
            const agDate = new Date(ag.data);
            return isSameDay_local(agDate, date) && ag.idcTipoPedido === 1;
          }).length
        : 0;
    } else if (modoVisualizacao === "descarga") {
      return type === 2
        ? agendamentos.filter((ag) => {
            const agDate = new Date(ag.data);
            return isSameDay_local(agDate, date) && ag.idcTipoPedido === 2;
          }).length
        : 0;
    }

    return 0;
  };

  const days = getDaysInMonth(dataAtual);
  const firstDayOffset = getFirstDayOffset(dataAtual);

  const weekdayLabels = useCompactLayout
    ? ["D", "S", "T", "Q", "Q", "S", "S"]
    : ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  const hoje = new Date();

  return (
    <div
      className={className}
      style={{
        width: "100%",
        maxWidth: "100%",
        margin: "0 auto",
        backgroundColor: "#fff",
        borderRadius: "0px",
        padding: "0px",
        boxSizing: "border-box",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      <div
        ref={calendarRef}
        style={{
          width: "100%",
          maxWidth: "100%",
          margin: "0 auto",
          backgroundColor: "#fff",
          borderRadius: "8px",
          padding: "0 0 8px 0",
          boxSizing: "border-box",
          overflow: "hidden",
          flex: mostrarGrafico ? "0 0 auto" : "1",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            marginBottom: "4px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "4px",
              padding: "0 8px",
              flexWrap: "wrap",
              gap: "8px",
            }}
          >
            <button
              onClick={onPrevMonth}
              style={{
                padding: useCompactLayout ? "4px 8px" : "8px 16px",
                backgroundColor: "#1976d2",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: useCompactLayout ? "12px" : "14px",
                flexShrink: 0,
              }}
            >
              {"<"}
            </button>

            {mostrarSeletorModo &&
              onChangeModo &&
              modosConfiguracao.length > 1 && (
                <div
                  style={{
                    display: "flex",
                    gap: "4px",
                    flexWrap: "wrap",
                  }}
                >
                  {modosConfiguracao.map((modo) => (
                    <button
                      key={modo.key}
                      onClick={() => onChangeModo(modo.key)}
                      style={{
                        padding: "6px 12px",
                        backgroundColor:
                          modoVisualizacao === modo.key
                            ? modo.cor || "#1976d2"
                            : "#e0e0e0",
                        color: modoVisualizacao === modo.key ? "white" : "#333",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        minWidth: useCompactLayout ? "60px" : "80px",
                        height: "30px",
                        fontSize: useCompactLayout ? "12px" : "14px",
                        fontWeight:
                          modoVisualizacao === modo.key ? "bold" : "normal",
                        boxShadow:
                          modoVisualizacao === modo.key
                            ? "0 2px 4px rgba(0,0,0,0.2)"
                            : "none",
                        transition: "all 0.2s ease",
                      }}
                    >
                      {modo.label}
                    </button>
                  ))}
                </div>
              )}

            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: useCompactLayout ? "6px" : "12px",
                minWidth: 0,
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontSize: useCompactLayout ? "16px" : "18px",
                  textTransform: "capitalize",
                  textAlign: "center",
                  flex: 1,
                  minWidth: 0,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {format(dataAtual, "MMMM yyyy", { locale: ptBR })}
              </h3>
            </div>

            <button
              onClick={onNextMonth}
              style={{
                padding: useCompactLayout ? "4px 8px" : "8px 16px",
                backgroundColor: "#1976d2",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: useCompactLayout ? "12px" : "14px",
                flexShrink: 0,
              }}
            >
              {">"}
            </button>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: useCompactLayout ? "4px" : "6px",
            width: "100%",
            boxSizing: "border-box",
            padding: "0 0 8px 0",
          }}
        >
          {weekdayLabels.map((day, index) => (
            <div
              key={`weekday-${index}`}
              style={{
                textAlign: "center",
                padding: useCompactLayout ? "4px" : "8px",
                fontWeight: "bold",
                backgroundColor: "#f5f5f5",
                borderRadius: "4px",
                fontSize: useCompactLayout ? "12px" : "14px",
              }}
            >
              {day}
            </div>
          ))}

          {Array.from({ length: firstDayOffset }).map((_, index) => (
            <div
              key={`empty-${index}`}
              style={{
                aspectRatio: "1",
                padding: "0",
                backgroundColor: "#f9f9f9",
                borderRadius: "6px",
                minWidth: useCompactLayout ? "25px" : "40px",
                ...cellSize,
              }}
            />
          ))}

          {days.map((date, index) => {
            const descargaCount = countEventsByType(date, 2);
            const cargaCount = countEventsByType(date, 1);
            const isToday = isSameDay_local(date, hoje);
            const isSelectedDay = isSameDay_local(date, dataAtual);

            return (
              <div
                key={`day-${index}`}
                onClick={() => onDayClick(date)}
                style={{
                  aspectRatio: "1",
                  backgroundColor: isSelectedDay
                    ? "#e3f2fd"
                    : isToday
                    ? "#fff3e0"
                    : "#ffffff",
                  borderRadius: "6px",
                  padding: useCompactLayout ? "2px" : "4px",
                  cursor: "pointer",
                  position: "relative",
                  border: isSelectedDay
                    ? "2px solid #1976d2"
                    : isToday
                    ? "2px solid #ff9800"
                    : "1px solid #e0e0e0",
                  display: "flex",
                  flexDirection: "column",
                  minWidth: useCompactLayout ? "24px" : "40px",
                  boxSizing: "border-box",
                  transition: "all 0.2s ease",
                  ...cellSize,
                }}
              >
                <div
                  style={{
                    fontSize: useCompactLayout ? "11px" : "13px",
                    color: isSelectedDay
                      ? "#1976d2"
                      : isToday
                      ? "#ff9800"
                      : "#666",
                    textDecoration: "none",
                    fontWeight: isToday || isSelectedDay ? "bold" : "normal",
                    marginBottom: "2px",
                    height: "14px",
                    textAlign: "center",
                  }}
                >
                  {date.getDate()}
                </div>
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    position: "relative",
                    height: "calc(100% - 14px)",
                    overflow: "hidden",
                    padding: "0 1px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      justifyContent: "flex-start",
                      width: "100%",
                      paddingTop: "1px",
                      position: "relative",
                      height: "100%",
                    }}
                  >
                    {useCompactLayout &&
                      (cargaCount > 0 || descargaCount > 0) && (
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "3px",
                            width: "100%",
                            marginTop: "2px",
                            flexWrap: "wrap",
                          }}
                        >
                          {(modoVisualizacao === "carga" ||
                            modoVisualizacao === "agendados" ||
                            modoVisualizacao === "todos") &&
                            cargaCount > 0 && (
                              <div
                                style={{
                                  backgroundColor:
                                    configBarrasDefault.carga.cor,
                                  borderRadius: "4px",
                                  width: "20px",
                                  height: "20px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontSize: "0.75rem",
                                  fontWeight: "bold",
                                  color: "white",
                                  border: "2px solid rgba(255,255,255,0.4)",
                                }}
                              >
                                {cargaCount > 9 ? "9+" : cargaCount}
                              </div>
                            )}

                          {(modoVisualizacao === "descarga" ||
                            modoVisualizacao === "agendados" ||
                            modoVisualizacao === "todos") &&
                            descargaCount > 0 && (
                              <div
                                style={{
                                  backgroundColor:
                                    configBarrasDefault.descarga.cor,
                                  borderRadius: "4px",
                                  width: "20px",
                                  height: "20px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontSize: "0.75rem",
                                  fontWeight: "bold",
                                  color: "white",
                                  border: "2px solid rgba(255,255,255,0.4)",
                                }}
                              >
                                {descargaCount > 9 ? "9+" : descargaCount}
                              </div>
                            )}
                        </div>
                      )}

                    {!useCompactLayout &&
                      (cargaCount > 0 || descargaCount > 0) && (
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "4px",
                            width: "100%",
                            padding: "2px",
                            boxSizing: "border-box",
                            alignItems: "center",
                          }}
                        >
                          {(modoVisualizacao === "carga" ||
                            modoVisualizacao === "agendados" ||
                            modoVisualizacao === "todos") &&
                            cargaCount > 0 && (
                              <div
                                style={{
                                  backgroundColor:
                                    configBarrasDefault.carga.cor,
                                  borderRadius: "6px",
                                  width: "28px",
                                  height: "28px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontSize: "0.9rem",
                                  fontWeight: "bold",
                                  color: "white",
                                  border: "2px solid rgba(255,255,255,0.4)",
                                }}
                              >
                                {cargaCount > 99 ? "99+" : cargaCount}
                              </div>
                            )}

                          {(modoVisualizacao === "descarga" ||
                            modoVisualizacao === "agendados" ||
                            modoVisualizacao === "todos") &&
                            descargaCount > 0 && (
                              <div
                                style={{
                                  backgroundColor:
                                    configBarrasDefault.descarga.cor,
                                  borderRadius: "6px",
                                  width: "28px",
                                  height: "28px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontSize: "0.9rem",
                                  fontWeight: "bold",
                                  color: "white",
                                  border: "2px solid rgba(255,255,255,0.4)",
                                }}
                              >
                                {descargaCount > 99 ? "99+" : descargaCount}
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

      {mostrarGrafico && (
        <div
          style={{
            flex: "1",
            marginTop: "12px",
            backgroundColor: "#f9f9f9",
            borderRadius: "6px",
            padding: "8px",
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
          }}
        >
          <div
            style={{
              fontSize: "0.9rem",
              fontWeight: "bold",
              color: "#333",
              marginBottom: "6px",
              textAlign: "center",
              flexShrink: 0,
            }}
          >
            {tituloGrafico ||
              `Distribuição por Horário - ${format(dataAtual, "dd/MM/yyyy")}`}
          </div>

          <div
            style={{
              flex: "1",
              width: "100%",
              minHeight: 0,
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dadosGrafico}
                margin={{ top: 5, right: 5, left: -15, bottom: 5 }}
                onClick={onGraficoClick}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="hora"
                  tick={{ fontSize: 9 }}
                  interval={useCompactLayout ? 1 : 0}
                />
                <YAxis
                  yAxisId={"0"}
                  tick={{ fontSize: 9 }}
                  allowDecimals={false}
                />
                <Tooltip
                  formatter={(value, name) => {
                    if (name === "carga")
                      return [value, configBarrasDefault.carga.nome];
                    if (name === "descarga")
                      return [value, configBarrasDefault.descarga.nome];
                    return [value, name];
                  }}
                  labelFormatter={(label) => `Horário: ${label}`}
                />
                <Legend wrapperStyle={{ fontSize: "9px" }} />

                {unavailableAreas.map((area, i) => (
                  <ReferenceArea key={`area-${i}`} {...area} />
                ))}

                <Bar
                  yAxisId={"0"}
                  dataKey="carga"
                  name={configBarrasDefault.carga.nome}
                  stackId="a"
                  fill={configBarrasDefault.carga.cor}
                  barSize={16}
                  hide={modoVisualizacao === "descarga"}
                  cursor={onGraficoClick ? "pointer" : "default"}
                />

                <Bar
                  yAxisId={"0"}
                  dataKey="descarga"
                  name={configBarrasDefault.descarga.nome}
                  stackId="a"
                  fill={configBarrasDefault.descarga.cor}
                  barSize={16}
                  hide={modoVisualizacao === "carga"}
                  cursor={onGraficoClick ? "pointer" : "default"}
                />

                {configuracaoBarras?.customizadas?.map(
                  (barra) =>
                    barra.visivel && (
                      <Bar
                        yAxisId={"0"}
                        key={barra.dataKey}
                        dataKey={barra.dataKey}
                        name={barra.nome}
                        stackId="a"
                        fill={barra.cor}
                        barSize={16}
                        cursor={onGraficoClick ? "pointer" : "default"}
                      />
                    )
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
