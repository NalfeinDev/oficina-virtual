import { Reflector } from '@nestjs/core';

export const Publica = Reflector.createDecorator<void, true>({ transform: () => true });
