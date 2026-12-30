import { cn } from 'cn';
import { Component, createRef, type ReactNode } from 'react';

interface PropiedadesLimiteDeError {
  children: ReactNode;
  className?: string;
  renderAlternativa: (reintentar: () => void) => ReactNode;
}

interface EstadoLimiteDeError {
  haFallado: boolean;
}

export class LimiteDeError extends Component<PropiedadesLimiteDeError, EstadoLimiteDeError> {
  override state = { haFallado: false };
  readonly caja = createRef<HTMLDivElement>();

  static getDerivedStateFromError(): EstadoLimiteDeError {
    return { haFallado: true };
  }

  override getSnapshotBeforeUpdate(): Element | null {
    return document.activeElement;
  }

  override componentDidUpdate(_: unknown, __: unknown, teniaElFoco: Element | null): void {
    if (teniaElFoco && !teniaElFoco.isConnected) this.caja.current?.focus();
  }

  readonly reintentar = () => this.setState({ haFallado: false });

  override render() {
    const { children, className, renderAlternativa } = this.props;
    return (
      <div ref={this.caja} tabIndex={-1} className={cn('outline-none', className)}>
        {this.state.haFallado ? renderAlternativa(this.reintentar) : children}
      </div>
    );
  }
}
