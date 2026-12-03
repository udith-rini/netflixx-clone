import React, { useState } from 'react';
import { Activity, BarChart3, TrendingUp } from 'lucide-react';

export function TelemetryChart({
  chartData,
  editable = false,
  onChangeMetric,
  onAdjustPoint,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [chartType, setChartType] = useState('area');

  const series = chartData?.series || [];
  const activeMetric = chartData?.activeMetric || 'State Checkpoints';
  const showLatency = activeMetric === 'Sync Latency (ms)';

  const values = series.map((pt) => (showLatency ? pt.latency : pt.value));
  const maxVal = Math.max(...values, 10);
  const minVal = 0;

  const width = 620;
  const height = 210;
  const padX = 36;
  const padY = 24;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = series.map((pt, idx) => {
    const val = showLatency ? pt.latency : pt.value;
    const x = series.length > 1 ? padX + (idx / (series.length - 1)) * innerW : padX + innerW / 2;
    const y = padY + innerH - ((val - minVal) / (maxVal - minVal || 1)) * innerH;
    return { ...pt, val, x, y, idx };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${points[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`
      : '';

  const metricOptions = ['State Checkpoints', 'Throughput', 'Sync Latency (ms)'];

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-[#0B1324]/90 p-5 shadow-lg shadow-black/20">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-sky-400" />
            <h3 className="text-sm font-semibold text-slate-100">
              Workspace Telemetry · {activeMetric}
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Interactive state metrics persisted across reloads & offline edits
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-slate-800 bg-[#060B18] p-0.5">
            {metricOptions.map((metric) => (
              <button
                key={metric}
                type="button"
                onClick={() => onChangeMetric?.(metric)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  activeMetric === metric
                    ? 'bg-sky-500/20 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {metric}
              </button>
            ))}
          </div>

          <div className="flex rounded-lg border border-slate-800 bg-[#060B18] p-0.5">
            <button
              type="button"
              onClick={() => setChartType('area')}
              title="Area Trend"
              className={`rounded-md p-1.5 transition ${
                chartType === 'area' ? 'bg-blue-600/25 text-sky-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setChartType('bar')}
              title="Bar Distribution"
              className={`rounded-md p-1.5 transition ${
                chartType === 'bar' ? 'bg-blue-600/25 text-sky-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="relative w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-52 w-full select-none">
          <defs>
            <linearGradient id="statesyncAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="statesyncBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = padY + t * innerH;
            const labelVal = Math.round(maxVal - t * maxVal);
            return (
              <g key={t}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="#1E293B"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                <text x={6} y={y + 4} fill="#64748B" fontSize="10" className="font-mono">
                  {labelVal}
                </text>
              </g>
            );
          })}

          {chartType === 'area' && points.length > 0 && (
            <>
              <path d={areaPath} fill="url(#statesyncAreaGrad)" />
              <path
                d={linePath}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {chartType === 'bar' &&
            points.map((p) => {
              const barW = Math.min(38, innerW / Math.max(points.length, 1) - 14);
              const barH = Math.max(4, height - padY - p.y);
              return (
                <rect
                  key={p.label}
                  x={p.x - barW / 2}
                  y={p.y}
                  width={barW}
                  height={barH}
                  rx="6"
                  fill="url(#statesyncBarGrad)"
                  opacity={hoveredIdx === null || hoveredIdx === p.idx ? 1 : 0.45}
                  className="transition-opacity duration-150"
                />
              );
            })}

          {/* Data Points & X Labels */}
          {points.map((p) => {
            const isHovered = hoveredIdx === p.idx;
            return (
              <g
                key={p.label}
                onMouseEnter={() => setHoveredIdx(p.idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? 6.5 : 4}
                  fill={isHovered ? '#38BDF8' : '#0B1324'}
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                />
                <rect
                  x={p.x - 22}
                  y={padY}
                  width="44"
                  height={innerH + 16}
                  fill="transparent"
                />
                <text
                  x={p.x}
                  y={height - 4}
                  textAnchor="middle"
                  fill={isHovered ? '#E2E8F0' : '#64748B'}
                  fontSize="11"
                >
                  {p.label}
                </text>
                {isHovered && (
                  <g transform={`translate(${Math.min(width - 115, Math.max(padX, p.x - 45))}, ${Math.max(4, p.y - 36)})`}>
                    <rect
                      width="94"
                      height="26"
                      rx="6"
                      fill="#0F172A"
                      stroke="#38BDF8"
                      strokeOpacity="0.5"
                    />
                    <text
                      x="47"
                      y="17"
                      textAnchor="middle"
                      fill="#F8FAFC"
                      fontSize="11"
                      className="font-mono"
                    >
                      {p.label}: {p.val}
                      {showLatency ? 'ms' : ''}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {editable && (
        <div className="mt-4 border-t border-slate-800/80 pt-3">
          <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
            <span>Adjust live series checkpoints (auto-persists to IndexedDB):</span>
            <span className="font-mono text-sky-400">
              {showLatency ? 'Latency (ms)' : 'Score / Events'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
            {series.map((pt, idx) => (
              <div
                key={pt.label}
                className="flex flex-col rounded-lg border border-slate-800 bg-[#060B18] p-2"
              >
                <span className="text-[11px] font-medium text-slate-400">{pt.label}</span>
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={showLatency ? pt.latency : pt.value}
                  onChange={(e) =>
                    onAdjustPoint?.(idx, showLatency ? 'latency' : 'value', Number(e.target.value) || 0)
                  }
                  className="mt-1 w-full rounded bg-slate-900 px-1.5 py-0.5 font-mono text-xs text-slate-100 outline-none ring-1 ring-slate-700 focus:ring-sky-500"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
