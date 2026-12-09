import React, { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, Home, RefreshCw, ShieldCheck } from 'lucide-react';

export interface ErrorBoundaryProps {
  children: ReactNode;
  onGoToIndex?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  declare readonly props: Readonly<ErrorBoundaryProps>;
  declare setState: (
    state:
      | Partial<ErrorBoundaryState>
      | ((
          prevState: Readonly<ErrorBoundaryState>,
          props: Readonly<ErrorBoundaryProps>
        ) => Partial<ErrorBoundaryState> | null),
    callback?: () => void
  ) => void;

  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  constructor(props: ErrorBoundaryProps) {
    super(props);
  }

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || null,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error(
      '[Vademecum ErrorBoundary] Errore di rendering intercettato:',
      error,
      errorInfo
    );
  }

  private handleReload = (): void => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  private handleGoToIndex = (): void => {
    this.setState({ hasError: false, errorMessage: null }, () => {
      if (this.props.onGoToIndex) {
        this.props.onGoToIndex();
        return;
      }

      if (typeof window !== 'undefined') {
        try {
          const url = new URL(window.location.href);
          url.searchParams.delete('view');
          url.searchParams.delete('autoprint');
          url.searchParams.set('sheetId', 'foglio-0');
          window.location.assign(url.toString());
        } catch {
          window.location.reload();
        }
      }
    });
  };

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        aria-live="assertive"
        className="min-h-screen bg-slate-100 print:bg-white flex items-center justify-center p-4 sm:p-8"
      >
        <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-xl print:shadow-none print:border-slate-300 overflow-hidden">
          {/* Fascia superiore rassicurante */}
          <div className="bg-slate-900 text-white px-6 py-5 sm:px-8 print:bg-slate-100 print:text-slate-900 print:border-b print:border-slate-300">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0 print:border-amber-600">
                <AlertTriangle className="w-6 h-6 text-amber-300 print:text-amber-700" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-amber-300 print:text-slate-600">
                  Vademecum Familiare
                </p>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                  Qualcosa è andato storto
                </h1>
              </div>
            </div>
          </div>

          {/* Corpo del messaggio */}
          <div className="p-6 sm:p-8 space-y-6">
            <p className="text-slate-700 text-base leading-relaxed">
              Il Vademecum ha incontrato un errore imprevisto. Non preoccuparti: i tuoi dati
              sono al sicuro. Prova a ricaricare la pagina. Se il problema persiste, contatta{' '}
              <span className="font-semibold text-slate-900">[NOME PADRE]</span> o il consulente.
            </p>

            {/* Box rassicurante sui dati */}
            <div className="flex items-start gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-900">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm leading-relaxed">
                <p className="font-semibold">I tuoi fogli e le tue annotazioni non sono andati persi.</p>
                <p className="text-emerald-800 mt-0.5">
                  Ricaricare la pagina o tornare all&apos;Indice (Foglio 0) ripristina normalmente
                  la visualizzazione senza cancellare alcun dato salvato.
                </p>
              </div>
            </div>

            {/* Azioni principali */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Ricarica la pagina</span>
              </button>

              <button
                type="button"
                onClick={this.handleGoToIndex}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-800 font-semibold text-sm border border-slate-300 transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                <span>Torna all&apos;Indice</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
