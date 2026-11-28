import {
  AlertCircle,
  AlertTriangle,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Info,
} from 'lucide-react';
import {
  GrowthEvaluation,
  IndicatorResult,
  StatusSeverity,
} from '../utils/whoCalculator';

interface GrowthSummaryCardsProps {
  evaluation: GrowthEvaluation;
  childName: string;
  onSaveRecord: () => void;
  justSaved: boolean;
}

function getSeverityStyle(severity: StatusSeverity) {
  switch (severity) {
    case 'normal':
      return {
        surface: 'bg-emerald-50/70 border-emerald-200',
        text: 'text-emerald-900',
        accent: 'text-emerald-700',
        Icon: CheckCircle2,
        badgeLabel: 'En rango adecuado',
      };
    case 'info':
      return {
        surface: 'bg-sky-50/70 border-sky-200',
        text: 'text-sky-900',
        accent: 'text-sky-700',
        Icon: Info,
        badgeLabel: 'Por encima del promedio',
      };
    case 'warning':
      return {
        surface: 'bg-amber-50/80 border-amber-200',
        text: 'text-amber-900',
        accent: 'text-amber-700',
        Icon: AlertTriangle,
        badgeLabel: 'Requiere seguimiento',
      };
    case 'alert':
      return {
        surface: 'bg-rose-50/80 border-rose-200',
        text: 'text-rose-900',
        accent: 'text-rose-700',
        Icon: AlertCircle,
        badgeLabel: 'Valoración pediátrica pronta',
      };
  }
}

function IndicatorCard({
  question,
  result,
  measuredValue,
  measuredUnit,
}: {
  question: string;
  result: IndicatorResult;
  measuredValue: string;
  measuredUnit: string;
}) {
  const style = getSeverityStyle(result.severity);
  const Icon = style.Icon;
  const formattedZ = `${result.zScore >= 0 ? '+' : ''}${result.zScore.toFixed(
    2
  )} DE`;

  return (
    <article
      className={`rounded-2xl border p-5 sm:p-6 transition-colors ${style.surface}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-600">{question}</p>
          <h3
            className={`mt-1.5 font-display text-lg sm:text-xl font-bold leading-snug ${style.text}`}
          >
            {result.label}
          </h3>
        </div>
        <Icon
          className={`w-6 h-6 shrink-0 mt-0.5 ${style.accent}`}
          aria-hidden="true"
        />
      </div>

      <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">
        {result.summary}
      </p>

      <div className="mt-4 pt-4 border-t border-slate-900/10 grid grid-cols-3 gap-3 text-xs">
        <div>
          <span className="block text-slate-500">Medición</span>
          <span className="mt-0.5 block font-mono-tabular font-semibold text-sm text-slate-900">
            {measuredValue} {measuredUnit}
          </span>
        </div>
        <div>
          <span className="block text-slate-500">Puntaje Z</span>
          <span
            className={`mt-0.5 block font-mono-tabular font-semibold text-sm ${style.accent}`}
          >
            {formattedZ}
          </span>
        </div>
        <div>
          <span className="block text-slate-500">Percentil aprox.</span>
          <span className="mt-0.5 block font-mono-tabular font-semibold text-sm text-slate-900">
            P{result.percentile}
          </span>
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-600">
        {result.indicatorName}{' '}
        <span className="text-slate-400" aria-hidden="true">
          ·
        </span>{' '}
        Rango saludable OMS:{' '}
        <span className="font-mono-tabular font-medium text-slate-800">
          {result.rangeMinNormal.toFixed(1)} – {result.rangeMaxNormal.toFixed(1)}{' '}
          {result.unit}
        </span>{' '}
        (mediana{' '}
        <span className="font-mono-tabular">
          {result.medianExpected.toFixed(1)}
        </span>
        )
      </p>
    </article>
  );
}

export function GrowthSummaryCards({
  evaluation,
  childName,
  onSaveRecord,
  justSaved,
}: GrowthSummaryCardsProps) {
  const { age, gender, weightKg, heightCm, bmi, heightForAge, nutritionalStatus, weightForAge, usesWfhForNutrition } =
    evaluation;

  const displayName = childName.trim()
    ? childName.trim()
    : gender === 'female'
      ? 'Tu hija'
      : 'Tu hijo';

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
            Resultado de {displayName}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            <span>{gender === 'female' ? 'Niña' : 'Niño'}</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="font-mono-tabular font-medium text-slate-800">
              {age.displayText}
            </span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="font-mono-tabular">{weightKg.toFixed(2)} kg</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="font-mono-tabular">{heightCm.toFixed(1)} cm</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="font-mono-tabular">IMC {bmi.toFixed(1)}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onSaveRecord}
          className={`no-print inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            justSaved
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
          }`}
        >
          {justSaved ? (
            <>
              <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span>Guardado en historial</span>
            </>
          ) : (
            <>
              <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
              <span>Guardar registro</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <IndicatorCard
          question="1. ¿La talla es adecuada para la edad?"
          result={heightForAge}
          measuredValue={heightCm.toFixed(1)}
          measuredUnit="cm"
        />

        <IndicatorCard
          question="2. ¿Cuál es el estado nutricional?"
          result={nutritionalStatus}
          measuredValue={
            usesWfhForNutrition ? weightKg.toFixed(2) : bmi.toFixed(1)
          }
          measuredUnit={usesWfhForNutrition ? 'kg' : 'kg/m²'}
        />
      </div>

      {weightForAge && (
        <div className="bg-white border border-slate-200 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="text-slate-700">
            <span className="font-semibold text-slate-900">
              Referencia complementaria (Peso para la edad):
            </span>{' '}
            {weightForAge.label}{' '}
            <span className="text-slate-400" aria-hidden="true">
              ·
            </span>{' '}
            <span className="font-mono-tabular text-slate-600">
              {weightForAge.zScore >= 0 ? '+' : ''}
              {weightForAge.zScore.toFixed(2)} DE (P{weightForAge.percentile})
            </span>
          </div>
          <div className="text-slate-500 font-mono-tabular whitespace-nowrap shrink-0">
            Mediana OMS: {weightForAge.medianExpected.toFixed(1)} kg
          </div>
        </div>
      )}
    </div>
  );
}
