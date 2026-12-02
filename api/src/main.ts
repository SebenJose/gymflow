import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { API_GLOBAL_PREFIX } from './common/http/api-prefix.js';

const DEFAULT_WEB_URL = 'http://localhost:3000';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix(API_GLOBAL_PREFIX);
  // A sessão vai em cookie: o CORS precisa liberar credenciais, e só para a origem do front.
  app.enableCors({
    origin: app.get(ConfigService).get<string>('WEB_URL') ?? DEFAULT_WEB_URL,
    credentials: true,
  });
  await app.listen(process.env.PORT ?? 3333);
}
await bootstrap();
