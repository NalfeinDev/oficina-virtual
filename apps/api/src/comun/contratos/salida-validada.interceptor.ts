import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  StandardSchemaSerializerInterceptor,
  type StandardSchemaSerializerInterceptorOptions,
} from '@nestjs/common';
import { mergeMap, type Observable } from 'rxjs';

type Esquema = StandardSchemaSerializerInterceptorOptions['schema'];

@Injectable()
export class SalidaValidadaInterceptor extends StandardSchemaSerializerInterceptor {
  override intercept(contexto: ExecutionContext, siguiente: CallHandler): Observable<unknown> {
    const esquema = this.getContextOptions(contexto)?.schema;
    return siguiente.handle().pipe(mergeMap((valor) => validarSalida(valor, esquema)));
  }
}

async function validarSalida(valor: unknown, esquema: Esquema): Promise<unknown> {
  if (!esquema) {
    if (valor === undefined) return undefined;
    throw new Error('Salida sin esquema');
  }
  const resultado = await esquema['~standard'].validate(valor);
  if (resultado.issues) throw new Error('Salida fuera del contrato');
  return resultado.value;
}
