import { cn } from 'cn';
import { Component, createRef, type ReactNode } from 'react';

import { TrozoSinTraer } from '../trozos/traer-trozo';

interface PropiedadesLimiteDeError {
  children: ReactNode;
  className?: string;
  renderAlternativa: (reintentar: () => void, error: unknown) => ReactNode;
}

interface EstadoLimiteDeError {
  haFallado: boolean;
  error?: unknown;
}

export class LimiteDeError extends Component<PropiedadesLimiteDeError, EstadoLimiteDeError> {
  override state: EstadoLimiteDeError = { haFallado: false };
  readonly caja = createRef<HTMLDivElement>();

  static getDerivedStateFromError(error: unknown): EstadoLimiteDeError {
    return { haFallado: true, error };
  }

  override getSnapshotBeforeUpdate(): Element | null {
    return document.activeElement;
  }

  override componentDidUpdate(_: unknown, __: unknown, teniaElFoco: Element | null): void {
    if (teniaElFoco && !teniaElFoco.isConnected) this.caja.current?.focus();
  }

  readonly reintentar = () => {
    if (this.state.error instanceof TrozoSinTraer) this.state.error.olvidar();
    this.setState({ haFallado: false, error: undefined });
  };

  override render() {
    const { children, className, renderAlternativa } = this.props;
    return (
      <div ref={this.caja} tabIndex={-1} className={cn('outline-none', className)}>
        {this.state.haFallado ? renderAlternativa(this.reintentar, this.state.error) : children}
      </div>
    );
  }
}
