import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Habilitar CORS para permitir requests desde el frontend
  app.enableCors();
  
  // Configurar Swagger
  const config = new DocumentBuilder()
    .setTitle('Confluence + Gemini API')
    .setDescription('API para gestionar páginas de Confluence con procesamiento de texto usando Gemini AI')
    .setVersion('1.0')
    .addTag('confluence')
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  
  await app.listen(process.env.PORT ?? 3001);
  console.log(`Backend running on port ${process.env.PORT ?? 3001}`);
  console.log(`Swagger documentation available at http://localhost:${process.env.PORT ?? 3001}/api`);
}
bootstrap();
