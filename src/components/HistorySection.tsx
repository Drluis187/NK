import { ArrowUpRight, Trash2 } from 'lucide-react';
import { SavedRecord } from './WhoGrowthChart';

interface HistorySectionProps {
  records: SavedRecord[];
  onLoadRecord: (record: SavedRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
}

export function HistorySection({
  records,
  onLoadRecord,
  onDeleteRecord,
  onClearAll,
}: HistorySectionProps) {
  return (
    <section
      id="historial"
      className="bg-white border border-slate-200 rounded-2xl p-6 no-print"
      aria-labelledby="history-heading"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h2
            id="history-heading"
            className="font-display text-lg font-bold text-slate-900"
          >
            Historial de mediciones guardadas
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Se guarda localmente en este navegador para seguir el progreso entre
            controles.
          </p>
        </div>

        {records.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="px-3 py-2 min-h-[36px] text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors self-start sm:self-auto cursor-pointer"
          >
            Borrar historial
          </button>
        )}
      </div>

      {records.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          Aún no hay registros guardados. Usa el botón{' '}
          <span className="font-semibold text-slate-700">Guardar registro</span>{' '}
          en los resultados para conservar una medición.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-4">Nombre</th>
                <th className="py-2.5 pr-4">Fecha med.</th>
                <th className="py-2.5 pr-4">Edad</th>
                <th className="py-2.5 pr-4">Peso / Talla</th>
                <th className="py-2.5 pr-4">Talla/Edad OMS</th>
                <th className="py-2.5 pr-4">Estado nutricional</th>
                <th className="py-2.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4 font-medium text-slate-900 whitespace-nowrap">
                    {rec.childName || (rec.gender === 'female' ? 'Niña' : 'Niño')}
                  </td>
                  <td className="py-3 pr-4 font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                    {rec.evalDate}
                  </td>
                  <td className="py-3 pr-4 font-mono-tabular text-xs text-slate-700 whitespace-nowrap">
                    {rec.ageText}
                  </td>
                  <td className="py-3 pr-4 font-mono-tabular text-xs text-slate-800 whitespace-nowrap">
                    {rec.weightKg.toFixed(1)} kg · {rec.heightCm.toFixed(1)} cm
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-700">
                    {rec.heightLabel}{' '}
                    <span className="font-mono-tabular text-slate-500">
                      ({rec.heightZ >= 0 ? '+' : ''}
                      {rec.heightZ.toFixed(1)} DE)
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-700">
                    {rec.nutritionLabel}{' '}
                    <span className="font-mono-tabular text-slate-500">
                      ({rec.nutritionZ >= 0 ? '+' : ''}
                      {rec.nutritionZ.toFixed(1)} DE)
                    </span>
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onLoadRecord(rec)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-teal-700 hover:bg-teal-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <span>Ver</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(rec.id)}
                        aria-label={`Eliminar registro de ${rec.evalDate}`}
                        className="p-2 min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
