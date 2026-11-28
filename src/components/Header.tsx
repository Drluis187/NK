import { Printer } from 'lucide-react';

interface HeaderProps {
  onPrint: () => void;
  hasEvaluation: boolean;
}

export function Header({ onPrint, hasEvaluation }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#evaluador"
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 rounded"
        >
          NutriKids Growth Tracker
        </a>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#evaluador"
            className="hover:text-teal-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Evaluador
          </a>
          <a
            href="#graficas"
            className="hover:text-teal-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Gráficas OMS
          </a>
          <a
            href="#recomendaciones"
            className="hover:text-teal-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Recomendaciones
          </a>
          <a
            href="#historial"
            className="hover:text-teal-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Historial
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrint}
            disabled={!hasEvaluation}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-semibold rounded-xl bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Imprimir guía</span>
          </button>
        </div>
      </div>
    </header>
  );
}
