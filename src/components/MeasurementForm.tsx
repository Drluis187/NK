import React from 'react';
import { Calendar, RotateCcw, Ruler, Scale, Sparkles } from 'lucide-react';
import { Gender } from '../data/whoLmsData';
import { calculateAgeBreakdown } from '../utils/whoCalculator';

export interface FormValues {
  childName: string;
  gender: Gender;
  birthDate: string;
  evalDate: string;
  weightKg: string;
  heightCm: string;
}

interface MeasurementFormProps {
  values: FormValues;
  onChange: (next: FormValues) => void;
  onSubmit: (e: React.FormEvent) => void;
  onReset: () => void;
  onApplyPreset: (preset: 'baby' | 'preschool' | 'school') => void;
  error: string | null;
}

export function MeasurementForm({
  values,
  onChange,
  onSubmit,
  onReset,
  onApplyPreset,
  error,
}: MeasurementFormProps) {
  const agePreview =
    values.birthDate && values.evalDate
      ? calculateAgeBreakdown(values.birthDate, values.evalDate)
      : null;

  const isUnderTwo = agePreview ? agePreview.totalMonths < 24 : false;

  const updateField = <K extends keyof FormValues>(
    field: K,
    value: FormValues[K]
  ) => {
    onChange({ ...values, [field]: value });
  };

  return (
    <section
      id="evaluador"
      className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7"
      aria-labelledby="form-heading"
    >
      <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h2
            id="form-heading"
            className="font-display text-xl font-bold text-slate-900"
          >
            Datos de tu hijo o hija
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Ingresa las mediciones recientes para compararlas con los estándares
            de la OMS.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          title="Limpiar formulario"
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Limpiar</span>
        </button>
      </div>

      <div className="mt-4">
        <span className="block text-xs font-medium text-slate-500 mb-2">
          Ejemplos rápidos para probar
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onApplyPreset('baby')}
            className="px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-teal-50 hover:text-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Bebé · 10 meses
          </button>
          <button
            type="button"
            onClick={() => onApplyPreset('preschool')}
            className="px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-teal-50 hover:text-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Preescolar · 3 años
          </button>
          <button
            type="button"
            onClick={() => onApplyPreset('school')}
            className="px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-teal-50 hover:text-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Escolar · 8 años
          </button>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
        <div>
          <label
            htmlFor="childName"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Nombre o apodo{' '}
            <span className="text-slate-400 font-normal">(opcional)</span>
          </label>
          <input
            id="childName"
            type="text"
            value={values.childName}
            onChange={(e) => updateField('childName', e.target.value)}
            placeholder="Ej. Sofía o Mateo"
            maxLength={40}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600 transition-colors"
          />
        </div>

        <div>
          <span className="block text-sm font-medium text-slate-800 mb-1.5">
            Género biológico (tablas OMS)
          </span>
          <div
            role="group"
            aria-label="Seleccionar género"
            className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl"
          >
            <button
              type="button"
              onClick={() => updateField('gender', 'female')}
              aria-pressed={values.gender === 'female'}
              className={`min-h-[44px] px-4 py-2 text-sm font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                values.gender === 'female'
                  ? 'bg-white text-teal-800 shadow-sm ring-1 ring-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Niña
            </button>
            <button
              type="button"
              onClick={() => updateField('gender', 'male')}
              aria-pressed={values.gender === 'male'}
              className={`min-h-[44px] px-4 py-2 text-sm font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                values.gender === 'male'
                  ? 'bg-white text-teal-800 shadow-sm ring-1 ring-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Niño
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="birthDate"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-800 mb-1.5"
            >
              <Calendar className="w-4 h-4 text-slate-400" aria-hidden="true" />
              <span>Fecha de nacimiento</span>
            </label>
            <input
              id="birthDate"
              type="date"
              required
              max={values.evalDate || undefined}
              value={values.birthDate}
              onChange={(e) => updateField('birthDate', e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono-tabular text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="evalDate"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-800 mb-1.5"
            >
              <Calendar className="w-4 h-4 text-slate-400" aria-hidden="true" />
              <span>Fecha de medición</span>
            </label>
            <input
              id="evalDate"
              type="date"
              required
              value={values.evalDate}
              onChange={(e) => updateField('evalDate', e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono-tabular text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600 transition-colors"
            />
          </div>
        </div>

        {agePreview && (
          <p className="text-xs text-slate-600 font-medium">
            Edad calculada:{' '}
            <span className="text-slate-900 font-semibold font-mono-tabular">
              {agePreview.displayText}
            </span>{' '}
            <span className="text-slate-400" aria-hidden="true">
              ·
            </span>{' '}
            <span className="font-mono-tabular">
              {agePreview.totalMonths.toFixed(1)} meses
            </span>
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="weightKg"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-800 mb-1.5"
            >
              <Scale className="w-4 h-4 text-slate-400" aria-hidden="true" />
              <span>Peso (kg)</span>
            </label>
            <div className="relative">
              <input
                id="weightKg"
                type="number"
                inputMode="decimal"
                step="0.05"
                min="0.5"
                max="200"
                required
                placeholder="Ej. 14.2"
                value={values.weightKg}
                onChange={(e) => updateField('weightKg', e.target.value)}
                className="w-full min-h-[44px] pl-3.5 pr-11 py-2 text-sm font-mono-tabular text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600 transition-colors"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 pointer-events-none">
                kg
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="heightCm"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-800 mb-1.5"
            >
              <Ruler className="w-4 h-4 text-slate-400" aria-hidden="true" />
              <span>{isUnderTwo ? 'Longitud (cm)' : 'Talla / Estatura (cm)'}</span>
            </label>
            <div className="relative">
              <input
                id="heightCm"
                type="number"
                inputMode="decimal"
                step="0.1"
                min="35"
                max="220"
                required
                placeholder="Ej. 96.5"
                value={values.heightCm}
                onChange={(e) => updateField('heightCm', e.target.value)}
                className="w-full min-h-[44px] pl-3.5 pr-11 py-2 text-sm font-mono-tabular text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600 transition-colors"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 pointer-events-none">
                cm
              </span>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          {isUnderTwo
            ? 'Consejo OMS (< 2 años): mide la longitud acostado boca arriba, con las piernas extendidas y sin zapatos.'
            : 'Consejo OMS (≥ 2 años): mide de pie, descalzo, con talones y espalda pegados a la pared y mirada al frente.'}
        </p>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 active:scale-[0.99] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
        >
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Evaluar según gráficas OMS</span>
        </button>
      </form>
    </section>
  );
}
