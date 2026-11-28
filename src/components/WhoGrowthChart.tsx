import React, { useMemo, useState } from 'react';
import {
  ChartCurvePoint,
  getChartSeries,
  GrowthEvaluation,
} from '../utils/whoCalculator';

export interface SavedRecord {
  id: string;
  childName: string;
  gender: 'male' | 'female';
  birthDate: string;
  evalDate: string;
  weightKg: number;
  heightCm: number;
  bmi: number;
  totalMonths: number;
  ageText: string;
  heightLabel: string;
  nutritionLabel: string;
  heightZ: number;
  nutritionZ: number;
  savedAt: string;
}

interface WhoGrowthChartProps {
  evaluation: GrowthEvaluation;
  history: SavedRecord[];
}

const CHART_WIDTH = 760;
const CHART_HEIGHT = 380;
const PAD = { top: 24, right: 64, bottom: 48, left: 56 };
const INNER_W = CHART_WIDTH - PAD.left - PAD.right;
const INNER_H = CHART_HEIGHT - PAD.top - PAD.bottom;

function buildPath(
  points: ChartCurvePoint[],
  accessor: (p: ChartCurvePoint) => number,
  xScale: (x: number) => number,
  yScale: (y: number) => number
): string {
  return points
    .map((p, idx) => {
      const cmd = idx === 0 ? 'M' : 'L';
      return `${cmd}${xScale(p.x).toFixed(1)},${yScale(accessor(p)).toFixed(1)}`;
    })
    .join(' ');
}

function buildBandPath(
  points: ChartCurvePoint[],
  upper: (p: ChartCurvePoint) => number,
  lower: (p: ChartCurvePoint) => number,
  xScale: (x: number) => number,
  yScale: (y: number) => number
): string {
  const top = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${xScale(p.x).toFixed(1)},${yScale(upper(p)).toFixed(1)}`)
    .join(' ');
  const bottom = [...points]
    .reverse()
    .map((p) => `L${xScale(p.x).toFixed(1)},${yScale(lower(p)).toFixed(1)}`)
    .join(' ');
  return `${top} ${bottom} Z`;
}

export function WhoGrowthChart({ evaluation, history }: WhoGrowthChartProps) {
  const [chartMode, setChartMode] = useState<'hfa' | 'nutrition'>('hfa');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const series = useMemo(
    () =>
      getChartSeries(
        evaluation.gender,
        chartMode,
        evaluation.age.totalMonths,
        evaluation.usesWfhForNutrition
      ),
    [
      evaluation.gender,
      chartMode,
      evaluation.age.totalMonths,
      evaluation.usesWfhForNutrition,
    ]
  );

  const childX =
    chartMode === 'hfa'
      ? evaluation.age.totalMonths
      : evaluation.usesWfhForNutrition
        ? evaluation.heightCm
        : evaluation.age.totalMonths;

  const childY =
    chartMode === 'hfa'
      ? evaluation.heightCm
      : evaluation.usesWfhForNutrition
        ? evaluation.weightKg
        : evaluation.bmi;

  const { yMin, yMax } = useMemo(() => {
    const allVals: number[] = [childY];
    series.points.forEach((p) => {
      allVals.push(p.sd3neg, p.sd3pos);
    });
    const rawMin = Math.min(...allVals);
    const rawMax = Math.max(...allVals);
    const padding = (rawMax - rawMin) * 0.07;
    return {
      yMin: Math.max(0, Math.floor((rawMin - padding) * 2) / 2),
      yMax: Math.ceil((rawMax + padding) * 2) / 2,
    };
  }, [series.points, childY]);

  const xScale = (x: number) =>
    PAD.left + ((x - series.xMin) / (series.xMax - series.xMin)) * INNER_W;

  const yScale = (y: number) =>
    PAD.top + INNER_H - ((y - yMin) / (yMax - yMin)) * INNER_H;

  const yTicks = useMemo(() => {
    const count = 6;
    const step = (yMax - yMin) / count;
    return Array.from({ length: count + 1 }, (_, i) => yMin + i * step);
  }, [yMin, yMax]);

  const xTicks = useMemo(() => {
    const span = series.xMax - series.xMin;
    const step = span <= 24 ? 3 : span <= 60 ? 6 : 12;
    const ticks: number[] = [];
    for (let x = series.xMin; x <= series.xMax; x += step) {
      ticks.push(x);
    }
    return ticks;
  }, [series.xMin, series.xMax]);

  const compatibleHistory = useMemo(() => {
    return history
      .filter((item) => item.gender === evaluation.gender)
      .map((item) => {
        const hx =
          chartMode === 'hfa'
            ? item.totalMonths
            : evaluation.usesWfhForNutrition
              ? item.heightCm
              : item.totalMonths;
        const hy =
          chartMode === 'hfa'
            ? item.heightCm
            : evaluation.usesWfhForNutrition
              ? item.weightKg
              : item.bmi;
        return { ...item, hx, hy };
      })
      .filter((item) => item.hx >= series.xMin && item.hx <= series.xMax)
      .sort((a, b) => a.hx - b.hx);
  }, [
    history,
    evaluation.gender,
    chartMode,
    evaluation.usesWfhForNutrition,
    series.xMin,
    series.xMax,
  ]);

  const lastPt = series.points[series.points.length - 1];
  const activeHoverPoint =
    hoveredIdx !== null ? series.points[hoveredIdx] : null;

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * CHART_WIDTH;
    const dataX =
      series.xMin +
      ((relX - PAD.left) / INNER_W) * (series.xMax - series.xMin);

    if (dataX < series.xMin || dataX > series.xMax) {
      setHoveredIdx(null);
      return;
    }

    let bestIdx = 0;
    let bestDist = Infinity;
    series.points.forEach((pt, idx) => {
      const dist = Math.abs(pt.x - dataX);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    setHoveredIdx(bestIdx);
  };

  const healthyBandUpper =
    chartMode === 'hfa'
      ? (p: ChartCurvePoint) => p.sd2pos
      : (p: ChartCurvePoint) => p.sd1pos;

  const healthyBandLower = (p: ChartCurvePoint) => p.sd2neg;

  const curveSpecs: {
    key: keyof ChartCurvePoint;
    label: string;
    color: string;
    dash?: string;
    width: number;
  }[] = [
    { key: 'sd3pos', label: '+3 DE', color: '#E11D48', dash: '4 4', width: 1.25 },
    { key: 'sd2pos', label: '+2 DE', color: '#D97706', dash: '5 3', width: 1.4 },
    { key: 'sd1pos', label: '+1 DE', color: '#64748B', dash: '2 3', width: 1.1 },
    { key: 'median', label: 'Mediana', color: '#059669', width: 2.2 },
    { key: 'sd1neg', label: '-1 DE', color: '#64748B', dash: '2 3', width: 1.1 },
    { key: 'sd2neg', label: '-2 DE', color: '#D97706', dash: '5 3', width: 1.4 },
    { key: 'sd3neg', label: '-3 DE', color: '#E11D48', dash: '4 4', width: 1.25 },
  ];

  const clampedX = Math.min(series.xMax, Math.max(series.xMin, childX));
  const clampedY = Math.min(yMax, Math.max(yMin, childY));
  const dotCx = xScale(clampedX);
  const dotCy = yScale(clampedY);

  return (
    <section
      id="graficas"
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"
      aria-labelledby="chart-heading"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2
            id="chart-heading"
            className="font-display text-lg font-bold text-slate-900"
          >
            {series.title}
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Franja verde: rango saludable OMS (
            {chartMode === 'hfa' ? '-2 a +2 DE' : '-2 a +1 DE'}). Desliza sobre
            la gráfica para consultar valores de referencia.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Tipo de gráfica OMS"
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={chartMode === 'hfa'}
            onClick={() => setChartMode('hfa')}
            className={`px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              chartMode === 'hfa'
                ? 'bg-white text-teal-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Talla / Edad
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={chartMode === 'nutrition'}
            onClick={() => setChartMode('nutrition')}
            className={`px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              chartMode === 'nutrition'
                ? 'bg-white text-teal-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Estado nutricional
          </button>
        </div>
      </div>

      <div className="mt-4 relative">
        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          className="w-full h-auto select-none overflow-visible"
          role="img"
          aria-label={`Gráfica OMS de ${series.title}`}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {/* Cuadrícula horizontal */}
          {yTicks.map((tick, i) => {
            const py = yScale(tick);
            return (
              <g key={`y-${i}`}>
                <line
                  x1={PAD.left}
                  x2={CHART_WIDTH - PAD.right}
                  y1={py}
                  y2={py}
                  stroke="#E2E8F0"
                  strokeWidth={1}
                />
                <text
                  x={PAD.left - 8}
                  y={py + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[11px] font-mono-tabular"
                >
                  {tick.toFixed(tick >= 100 ? 0 : 1)}
                </text>
              </g>
            );
          })}

          {/* Cuadrícula vertical */}
          {xTicks.map((tick) => {
            const px = xScale(tick);
            const label =
              series.xUnit === 'meses' && series.xMax > 60
                ? `${Math.round(tick / 12)}a`
                : `${tick}`;
            return (
              <g key={`x-${tick}`}>
                <line
                  x1={px}
                  x2={px}
                  y1={PAD.top}
                  y2={CHART_HEIGHT - PAD.bottom}
                  stroke="#F1F5F9"
                  strokeWidth={1}
                />
                <text
                  x={px}
                  y={CHART_HEIGHT - PAD.bottom + 18}
                  textAnchor="middle"
                  className="fill-slate-500 text-[11px] font-mono-tabular"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Zona saludable OMS */}
          <path
            d={buildBandPath(
              series.points,
              healthyBandUpper,
              healthyBandLower,
              xScale,
              yScale
            )}
            fill="#10B981"
            fillOpacity={0.11}
          />

          {/* Curvas DE */}
          {curveSpecs.map((spec) => (
            <g key={spec.key}>
              <path
                d={buildPath(
                  series.points,
                  (p) => p[spec.key],
                  xScale,
                  yScale
                )}
                fill="none"
                stroke={spec.color}
                strokeWidth={spec.width}
                strokeDasharray={spec.dash}
                opacity={spec.key === 'median' ? 0.95 : 0.78}
              />
              <text
                x={CHART_WIDTH - PAD.right + 6}
                y={yScale(lastPt[spec.key]) + 3.5}
                className="text-[10px] font-mono-tabular font-medium"
                fill={spec.color}
              >
                {spec.label}
              </text>
            </g>
          ))}

          {/* Historial compatible */}
          {compatibleHistory.length > 0 && (
            <g>
              {compatibleHistory.map((pt) => (
                <circle
                  key={pt.id}
                  cx={xScale(pt.hx)}
                  cy={yScale(pt.hy)}
                  r={4}
                  fill="#94A3B8"
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                />
              ))}
            </g>
          )}

          {/* Línea guía de hover */}
          {activeHoverPoint && (
            <line
              x1={xScale(activeHoverPoint.x)}
              x2={xScale(activeHoverPoint.x)}
              y1={PAD.top}
              y2={CHART_HEIGHT - PAD.bottom}
              stroke="#0F766E"
              strokeWidth={1}
              strokeDasharray="3 3"
              opacity={0.55}
            />
          )}

          {/* Punto medido del niño/a */}
          <g>
            <circle
              cx={dotCx}
              cy={dotCy}
              r={10}
              fill="#0D9488"
              fillOpacity={0.18}
            />
            <circle
              cx={dotCx}
              cy={dotCy}
              r={5.5}
              fill="#0F766E"
              stroke="#FFFFFF"
              strokeWidth={2}
            />
            <g
              transform={`translate(${
                dotCx > CHART_WIDTH - 150 ? dotCx - 98 : dotCx + 12
              }, ${Math.max(PAD.top + 8, dotCy - 12)})`}
            >
              <rect
                width={86}
                height={24}
                rx={6}
                fill="#0F172A"
                fillOpacity={0.92}
              />
              <text
                x={43}
                y={16}
                textAnchor="middle"
                className="fill-white text-[11px] font-mono-tabular font-semibold"
              >
                {childY.toFixed(1)} {series.yUnit}
              </text>
            </g>
          </g>

          {/* Etiquetas de ejes */}
          <text
            x={PAD.left + INNER_W / 2}
            y={CHART_HEIGHT - 8}
            textAnchor="middle"
            className="fill-slate-600 text-xs font-medium"
          >
            {series.xUnit === 'meses' && series.xMax > 60
              ? 'Edad (años)'
              : series.xLabel}
          </text>
          <text
            x={16}
            y={PAD.top + INNER_H / 2}
            textAnchor="middle"
            transform={`rotate(-90 16 ${PAD.top + INNER_H / 2})`}
            className="fill-slate-600 text-xs font-medium"
          >
            {series.yLabel}
          </text>
        </svg>

        {/* Barra de inspección interactiva debajo de la gráfica */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 min-h-[32px]">
          {activeHoverPoint ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-tabular">
              <span className="font-semibold text-slate-900">
                {series.xUnit === 'meses'
                  ? `${activeHoverPoint.x} meses`
                  : `${activeHoverPoint.x} cm`}
              </span>
              <span>
                -2 DE: {activeHoverPoint.sd2neg.toFixed(1)} {series.yUnit}
              </span>
              <span className="text-emerald-700 font-semibold">
                Mediana: {activeHoverPoint.median.toFixed(1)} {series.yUnit}
              </span>
              <span>
                +2 DE: {activeHoverPoint.sd2pos.toFixed(1)} {series.yUnit}
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-700 inline-block" />
                Medición actual
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-emerald-600 inline-block" />
                Mediana OMS (P50)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-amber-600 inline-block" />
                Límites ±2 DE
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-rose-600 inline-block" />
                Límites ±3 DE
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
