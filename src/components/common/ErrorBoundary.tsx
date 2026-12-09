import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

// A deploy can invalidate lazily-loaded chunks the open tab still references
const isChunkLoadError = (error: Error | null) =>
  !!error && /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk/i.test(error.message);

/** Last line of defence: renders a branded recovery page instead of a blank screen. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled UI error:', error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const chunkError = isChunkLoadError(error);

    return (
      <div className="flex min-h-screen flex-col bg-background">
        <header className="px-5 py-5 sm:px-8">
          <a href="/" aria-label="Tanishra home">
            <BrandLogo />
          </a>
        </header>
        <main className="flex flex-1 items-center justify-center px-6 pb-16">
          <div className="max-w-md text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-destructive/25 bg-destructive/10 text-destructive">
              <AlertTriangle className="h-7 w-7" strokeWidth={1.6} />
            </div>
            <h1 className="mt-6 font-display text-3xl font-semibold text-foreground">
              {chunkError ? 'A new version is available' : 'Something went wrong'}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {chunkError
                ? 'Tanishra was just updated. Reload the page to get the latest version.'
                : "An unexpected error stopped this page from loading. Your wallet and orders are safe — please reload or head back home."}
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                <RefreshCw className="h-4 w-4" /> Reload page
              </button>
              <a
                href="/"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border px-6 text-sm font-semibold text-foreground hover:border-primary/50"
              >
                <Home className="h-4 w-4" /> Go home
              </a>
            </div>
          </div>
        </main>
      </div>
    );
  }
}
