import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ListChecks,
  PhoneCall,
} from 'lucide-react';

export const ONBOARDING_STORAGE_KEY = 'vademecum_onboarding_completato';

export interface OnboardingProps {
  onComplete: () => void;
}

interface OnboardingStep {
  id: number;
  title: string;
  description: string;
  badge: string;
  accentBg: string;
  accentBorder: string;
  accentIconColor: string;
  badgeBg: string;
  badgeText: string;
  renderIcon: () => React.ReactNode;
}

const STEPS: OnboardingStep[] = [
  {
    id: 1,
    title: "Cos'è questo Vademecum",
    description:
      'Questo Vademecum è un insieme di fogli che raccolgono tutto ciò che serve alla tua famiglia: conti, investimenti, polizze, istruzioni, e molto altro. È pensato per essere consultato in qualsiasi momento, anche in caso di emergenza.',
    badge: 'Benvenuto',
    accentBg: 'bg-slate-900',
    accentBorder: 'border-slate-700',
    accentIconColor: 'text-amber-300',
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-700',
    renderIcon: () => (
      <BookOpen className="w-10 h-10 text-amber-300" aria-hidden="true" />
    ),
  },
  {
    id: 2,
    title: 'Come si usa',
    description:
      'Ogni foglio è indipendente e autoportante. Puoi leggerlo, stamparlo e aggiornarlo senza toccare gli altri. Se modifichi un foglio, stampa la nuova versione e sostituiscila nel raccoglitore fisico. Registra la modifica nel Foglio 8.',
    badge: 'Organizzazione',
    accentBg: 'bg-indigo-900',
    accentBorder: 'border-indigo-700',
    accentIconColor: 'text-indigo-200',
    badgeBg: 'bg-indigo-50',
    badgeText: 'text-indigo-700',
    renderIcon: () => (
      <ListChecks className="w-10 h-10 text-indigo-200" aria-hidden="true" />
    ),
  },
  {
    id: 3,
    title: 'Cosa fare in caso di emergenza',
    description:
      'In caso di emergenza, apri il Foglio 19 (SOS Famiglia). Trovi subito cosa fare, passo dopo passo, per i primi 30 giorni. Non prendere decisioni affrettate: leggi con calma e segui le istruzioni.',
    badge: 'SOS Famiglia',
    accentBg: 'bg-rose-700',
    accentBorder: 'border-rose-500',
    accentIconColor: 'text-white',
    badgeBg: 'bg-rose-50',
    badgeText: 'text-rose-700',
    renderIcon: () => (
      <div className="relative flex items-center justify-center">
        <PhoneCall className="w-10 h-10 text-white" aria-hidden="true" />
        <span className="absolute -top-2 -right-3 px-1.5 py-0.5 rounded bg-amber-300 text-slate-950 text-[10px] font-black tracking-wider leading-none shadow-sm">
          SOS
        </span>
      </div>
    ),
  },
];

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);

  const step = STEPS[currentStepIndex];
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === STEPS.length - 1;

  const markCompletedAndFinish = () => {
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    } catch {
      // Ignora eventuali errori di accesso a localStorage
    }
    onComplete();
  };

  const handleNext = () => {
    if (!isLastStep) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      markCompletedAndFinish();
    }
  };

  const handleBack = () => {
    if (!isFirstStep) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  return (
    <div
      role="region"
      aria-label="Introduzione al Vademecum"
      className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6"
    >
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden flex flex-col">
        {/* Intestazione con contatore passo e pulsante Salta in alto a destra */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-100">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Passo {currentStepIndex + 1} di {STEPS.length}
          </span>
          <button
            type="button"
            onClick={markCompletedAndFinish}
            className="text-sm font-medium text-slate-500 hover:text-slate-900 px-2.5 py-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Salta
          </button>
        </div>

        {/* Corpo centrale della schermata */}
        <div className="px-6 py-8 sm:px-10 sm:py-10 flex flex-col items-center text-center">
          {/* Icona illustrativa */}
          <div
            className={`w-20 h-20 rounded-2xl ${step.accentBg} border ${step.accentBorder} flex items-center justify-center shadow-md mb-6 transition-colors duration-200`}
          >
            {step.renderIcon()}
          </div>

          {/* Etichetta sezione */}
          <span
            className={`inline-block px-3 py-1 rounded-md text-xs font-semibold tracking-wide uppercase mb-3 ${step.badgeBg} ${step.badgeText}`}
          >
            {step.badge}
          </span>

          {/* Titolo */}
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-4">
            {step.title}
          </h1>

          {/* Testo descrittivo */}
          <p className="text-slate-600 text-base sm:text-[17px] leading-relaxed max-w-md">
            {step.description}
          </p>

          {/* Indicatori di progresso */}
          <div
            className="flex items-center justify-center gap-2 mt-8"
            aria-label={`Schermata ${currentStepIndex + 1} di ${STEPS.length}`}
          >
            {STEPS.map((s, idx) => {
              const isActive = idx === currentStepIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCurrentStepIndex(idx)}
                  aria-label={`Vai alla schermata ${idx + 1}: ${s.title}`}
                  aria-current={isActive ? 'step' : undefined}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    isActive
                      ? 'w-8 bg-slate-900'
                      : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Barra di navigazione inferiore */}
        <div className="px-6 py-4 sm:px-8 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          {!isFirstStep ? (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-semibold text-sm border border-slate-300 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Indietro</span>
            </button>
          ) : (
            <div aria-hidden="true" />
          )}

          {!isLastStep ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
            >
              <span>Avanti</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={markCompletedAndFinish}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Inizia</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
