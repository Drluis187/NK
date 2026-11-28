import {
  Activity,
  Apple,
  CheckCircle2,
  HeartHandshake,
  Stethoscope,
} from 'lucide-react';
import { PediatricGuidance } from '../utils/recommendationsEngine';

interface RecommendationsPanelProps {
  guidance: PediatricGuidance;
}

export function RecommendationsPanel({ guidance }: RecommendationsPanelProps) {
  const { pediatricUrgency, nutrition, physicalActivity, parentTips } =
    guidance;

  const urgencyStyles =
    pediatricUrgency.level === 'priority'
      ? {
          container: 'bg-rose-50/70 border-rose-200',
          heading: 'text-rose-950',
          icon: 'text-rose-700',
          tag: 'Atención pediátrica prioritaria',
        }
      : pediatricUrgency.level === 'recommended'
        ? {
            container: 'bg-amber-50/70 border-amber-200',
            heading: 'text-amber-950',
            icon: 'text-amber-700',
            tag: 'Valoración médica sugerida',
          }
        : {
            container: 'bg-emerald-50/60 border-emerald-200',
            heading: 'text-emerald-950',
            icon: 'text-emerald-700',
            tag: 'Control preventivo habitual',
          };

  return (
    <section
      id="recomendaciones"
      className="space-y-6"
      aria-labelledby="recs-heading"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2
            id="recs-heading"
            className="font-display text-2xl font-bold text-slate-900"
          >
            Recomendaciones personalizadas
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Orientación práctica adaptada a la edad y resultados OMS de tu hijo
            o hija.
          </p>
        </div>
      </div>

      {/* Consulta pediátrica */}
      <article
        className={`rounded-2xl border p-6 ${urgencyStyles.container}`}
      >
        <div className="flex items-start gap-4">
          <div className="p-2.5 rounded-xl bg-white/80 border border-slate-900/10 shrink-0">
            <Stethoscope
              className={`w-6 h-6 ${urgencyStyles.icon}`}
              aria-hidden="true"
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className={`text-xs font-semibold ${urgencyStyles.icon}`}>
              {urgencyStyles.tag}
            </p>
            <h3
              className={`mt-1 font-display text-lg sm:text-xl font-bold ${urgencyStyles.heading}`}
            >
              {pediatricUrgency.title}
            </h3>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed max-w-3xl">
              {pediatricUrgency.description}
            </p>

            <ul className="mt-4 space-y-2">
              {pediatricUrgency.checklist.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-slate-800"
                >
                  <CheckCircle2
                    className={`w-4 h-4 mt-0.5 shrink-0 ${urgencyStyles.icon}`}
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </article>

      {/* Alimentación y Actividad física en 2 columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <article className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-start gap-3.5 pb-4 border-b border-slate-100">
            <div className="p-2.5 rounded-xl bg-teal-50 text-teal-700 shrink-0">
              <Apple className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                {nutrition.title}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {nutrition.subtitle}
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-3.5">
            {nutrition.items.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed"
              >
                <span className="font-mono-tabular text-xs font-semibold text-teal-700 mt-0.5 shrink-0">
                  0{idx + 1}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-start gap-3.5 pb-4 border-b border-slate-100">
            <div className="p-2.5 rounded-xl bg-sky-50 text-sky-700 shrink-0">
              <Activity className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                {physicalActivity.title}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {physicalActivity.subtitle}
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-3.5">
            {physicalActivity.items.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed"
              >
                <span className="font-mono-tabular text-xs font-semibold text-sky-700 mt-0.5 shrink-0">
                  0{idx + 1}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>

      {/* Guía tranquila para padres */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center gap-2.5 text-slate-900 font-display font-bold text-base">
          <HeartHandshake className="w-5 h-5 text-teal-700" aria-hidden="true" />
          <h3>Claves tranquilas para acompañar su crecimiento</h3>
        </div>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-5">
          {parentTips.map((tip, idx) => (
            <p
              key={idx}
              className="text-sm text-slate-600 leading-relaxed"
            >
              {tip}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
