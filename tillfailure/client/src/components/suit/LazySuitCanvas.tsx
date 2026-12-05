import { Component, lazy, Suspense, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';
import type { SuitCanvasProps } from './SuitCanvas';

const SuitCanvas = lazy(() => import('./SuitCanvas'));

function Fallback({ className = '', text = 'Loading the 3D Smart Suit' }: { className?: string; text?: string }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className="flex flex-col items-center gap-4 text-sm text-muted" role="status">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-orange/30 border-t-orange" aria-hidden="true" />
        {text}
      </div>
    </div>
  );
}

class WebGLBoundary extends Component<{ children: ReactNode; className?: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return <Fallback className={this.props.className} text="3D view is not available on this device. Your browser may have WebGL turned off." />;
    }
    return this.props.children;
  }
}

export function LazySuitCanvas(props: SuitCanvasProps) {
  return (
    <WebGLBoundary className={props.className}>
      <Suspense fallback={<Fallback className={props.className} />}>
        <SuitCanvas {...props} />
      </Suspense>
    </WebGLBoundary>
  );
}

export function PauseButton({ paused, onToggle, className = '' }: { paused: boolean; onToggle: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={paused}
      className={`inline-flex items-center gap-2 rounded-full border border-line bg-black/60 px-3 py-2 text-xs font-semibold text-ink backdrop-blur hover:border-orange ${className}`}
    >
      {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
      {paused ? 'Play animation' : 'Pause animation'}
    </button>
  );
}
