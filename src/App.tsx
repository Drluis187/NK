import React, { useEffect, useMemo, useState } from 'react';
import { Heart } from 'lucide-react';
import { GrowthSummaryCards } from './components/GrowthSummaryCards';
import { Header } from './components/Header';
import { HistorySection } from './components/HistorySection';
import { FormValues, MeasurementForm } from './components/MeasurementForm';
import { RecommendationsPanel } from './components/RecommendationsPanel';
import { SavedRecord, WhoGrowthChart } from './components/WhoGrowthChart';
import { generateRecommendations } from './utils/recommendationsEngine';
import { evaluateChildGrowth, GrowthEvaluation } from './utils/whoCalculator';

const STORAGE_KEY = 'crecebien_oms_history_v1';
const HERO_IMAGE_PATH =
  '/assets/aistudio/IMG_20261127_201951-Picsart-AiImageEnhancer_36b97c7c.jpg';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function subtractMonthsIso(refIso: string, monthsAgo: number): string {
  const d = new Date(`${refIso}T00:00:00`);
  d.setMonth(d.getMonth() - monthsAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function App() {
  const today = useMemo(() => getTodayIso(), []);
  const [heroImageError, setHeroImageError] = useState(false);

  const [formValues, setFormValues] = useState<FormValues>(() => ({
    childName: 'Sofía',
    gender: 'female',
    birthDate: subtractMonthsIso(today, 36),
    evalDate: today,
    weightKg: '14.0',
    heightCm: '95.2',
  }));

  const [evaluation, setEvaluation] = useState<GrowthEvaluation | null>(() => {
    const initial = evaluateChildGrowth({
      gender: 'female',
      birthDate: subtractMonthsIso(today, 36),
      evalDate: today,
      weightKg: 14.0,
      heightCm: 95.2,
    });
    return 'error' in initial ? null : initial;
  });

  const [formError, setFormError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const [history, setHistory] = useState<SavedRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignorar si el almacenamiento local está restringido
    }
  }, [history]);

  const runEvaluation = (vals: FormValues, showErrors: boolean) => {
    const weight = parseFloat(vals.weightKg.replace(',', '.'));
    const height = parseFloat(vals.heightCm.replace(',', '.'));

    if (!vals.birthDate || !vals.evalDate || isNaN(weight) || isNaN(height)) {
      if (showErrors) {
        setFormError(
          'Por favor completa la fecha de nacimiento, el peso y la talla para evaluar.'
        );
      }
      return;
    }

    const res = evaluateChildGrowth({
      gender: vals.gender,
      birthDate: vals.birthDate,
      evalDate: vals.evalDate,
      weightKg: weight,
      heightCm: height,
    });

    if ('error' in res) {
      if (showErrors) {
        setFormError(res.error);
      }
      return;
    }

    setFormError(null);
    setEvaluation(res);
  };

  const handleFormChange = (next: FormValues) => {
    setFormValues(next);
    setJustSaved(false);
    // Actualización inmediata si todos los campos son numéricos y válidos
    const weight = parseFloat(next.weightKg.replace(',', '.'));
    const height = parseFloat(next.heightCm.replace(',', '.'));
    if (next.birthDate && next.evalDate && !isNaN(weight) && !isNaN(height)) {
      const res = evaluateChildGrowth({
        gender: next.gender,
        birthDate: next.birthDate,
        evalDate: next.evalDate,
        weightKg: weight,
        heightCm: height,
      });
      if (!('error' in res)) {
        setFormError(null);
        setEvaluation(res);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runEvaluation(formValues, true);
  };

  const handleReset = () => {
    setFormValues({
      childName: '',
      gender: 'female',
      birthDate: '',
      evalDate: today,
      weightKg: '',
      heightCm: '',
    });
    setEvaluation(null);
    setFormError(null);
    setJustSaved(false);
  };

  const handleApplyPreset = (preset: 'baby' | 'preschool' | 'school') => {
    let next: FormValues;
    if (preset === 'baby') {
      next = {
        childName: 'Mateo',
        gender: 'male',
        birthDate: subtractMonthsIso(today, 10),
        evalDate: today,
        weightKg: '9.2',
        heightCm: '73.5',
      };
    } else if (preset === 'preschool') {
      next = {
        childName: 'Sofía',
        gender: 'female',
        birthDate: subtractMonthsIso(today, 36),
        evalDate: today,
        weightKg: '14.0',
        heightCm: '95.2',
      };
    } else {
      next = {
        childName: 'Lucas',
        gender: 'male',
        birthDate: subtractMonthsIso(today, 96),
        evalDate: today,
        weightKg: '31.5',
        heightCm: '126.8',
      };
    }
    setFormValues(next);
    setJustSaved(false);
    runEvaluation(next, true);
  };

  const handleSaveRecord = () => {
    if (!evaluation) return;
    const newRecord: SavedRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      childName: formValues.childName.trim(),
      gender: evaluation.gender,
      birthDate: evaluation.birthDate,
      evalDate: evaluation.evalDate,
      weightKg: evaluation.weightKg,
      heightCm: evaluation.heightCm,
      bmi: evaluation.bmi,
      totalMonths: evaluation.age.totalMonths,
      ageText: evaluation.age.displayText,
      heightLabel: evaluation.heightForAge.shortLabel,
      nutritionLabel: evaluation.nutritionalStatus.shortLabel,
      heightZ: evaluation.heightForAge.zScore,
      nutritionZ: evaluation.nutritionalStatus.zScore,
      savedAt: new Date().toISOString(),
    };
    setHistory((prev) => [newRecord, ...prev]);
    setJustSaved(true);
  };

  const handleLoadRecord = (record: SavedRecord) => {
    const next: FormValues = {
      childName: record.childName,
      gender: record.gender,
      birthDate: record.birthDate,
      evalDate: record.evalDate,
      weightKg: record.weightKg.toString(),
      heightCm: record.heightCm.toString(),
    };
    setFormValues(next);
    setJustSaved(false);
    runEvaluation(next, true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteRecord = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAllHistory = () => {
    setHistory([]);
  };

  const guidance = useMemo(
    () => (evaluation ? generateRecommendations(evaluation) : null),
    [evaluation]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAFC] text-slate-900">
      <Header
        onPrint={() => window.print()}
        hasEvaluation={Boolean(evaluation)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        {/* Encabezado introductorio en dos columnas con ilustración familiar */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-4 py-1">
            <p className="text-xs font-medium text-teal-800">
              Patrones de crecimiento infantil OMS · 0 a 19 años
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 text-balance max-w-2xl">
              Seguimiento claro del crecimiento y nutrición de tu hijo o hija
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              Introduce su género, fecha de nacimiento, peso y talla para conocer
              al instante si su estatura es adecuada para su edad, su estado
              nutricional y qué hábitos de alimentación, movimiento o seguimiento
              pediátrico son ideales para su etapa.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-600">
              <span>Talla para la edad</span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>Estado nutricional</span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>Guía alimentaria y pediátrica</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-56 sm:h-64 lg:h-full lg:min-h-[260px] w-full rounded-2xl overflow-hidden border border-slate-200 bg-white">
              {!heroImageError ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Madre e hijo sonriendo juntos en la mesa frente a una comida saludable con verduras, proteínas, agua y frutas"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImageError(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-teal-50 via-slate-50 to-emerald-50 flex flex-col items-center justify-center p-6 text-center">
                  <Heart
                    className="w-8 h-8 text-teal-700 mb-2"
                    aria-hidden="true"
                  />
                  <p className="font-display text-sm font-semibold text-slate-800">
                    Alimentación saludable y crecimiento en familia
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Espacio principal de trabajo en dos zonas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-5 no-print">
            <MeasurementForm
              values={formValues}
              onChange={handleFormChange}
              onSubmit={handleSubmit}
              onReset={handleReset}
              onApplyPreset={handleApplyPreset}
              error={formError}
            />
          </div>

          <div className="lg:col-span-7 space-y-6">
            {evaluation ? (
              <>
                <GrowthSummaryCards
                  evaluation={evaluation}
                  childName={formValues.childName}
                  onSaveRecord={handleSaveRecord}
                  justSaved={justSaved}
                />
                <WhoGrowthChart evaluation={evaluation} history={history} />
              </>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Listo para evaluar una nueva medición
                </h2>
                <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                  Completa la fecha de nacimiento, peso y talla en el formulario
                  (o elige un ejemplo rápido) para ver las gráficas de la OMS y
                  las recomendaciones personalizadas.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Recomendaciones personalizadas */}
        {guidance && <RecommendationsPanel guidance={guidance} />}

        {/* Historial guardado */}
        <HistorySection
          records={history}
          onLoadRecord={handleLoadRecord}
          onDeleteRecord={handleDeleteRecord}
          onClearAll={handleClearAllHistory}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p className="max-w-3xl leading-relaxed">
            <span className="font-semibold text-slate-700">
              Nota orientativa para padres:
            </span>{' '}
            Los cálculos utilizan parámetros LMS oficiales de la Organización
            Mundial de la Salud (OMS 2006 para 0–5 años y OMS 2007 para 5–19
            años). Esta herramienta es informativa y no sustituye la valoración
            clínica individualizada de un médico pediatra.
          </p>
          <p className="whitespace-nowrap shrink-0 text-slate-500">
            NutriKids Growth Tracker · Guía Familiar
          </p>
        </div>
      </footer>
    </div>
  );
}
