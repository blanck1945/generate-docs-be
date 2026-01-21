import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private readonly apiKey: string | undefined;

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('GEMINI_API_KEY');
  }

  async processText(text: string): Promise<string> {
    if (!this.apiKey) {
      this.logger.warn('GEMINI_API_KEY no configurada, usando texto original');
      return text;
    }

    try {
      const genAI = new GoogleGenerativeAI(this.apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `Eres un asistente experto en documentación técnica. 
Convierte el siguiente texto en un documento bien estructurado y formateado para Confluence.
Usa formato Confluence Storage Format (HTML) con:
- Títulos y subtítulos apropiados
- Listas cuando sea necesario
- Párrafos bien organizados
- Énfasis en puntos importantes

Texto a procesar:
${text}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error: any) {
      this.logger.warn(
        'Error procesando con Gemini, usando texto original:',
        error,
      );
      // Continuar con el texto original si Gemini falla
      return text;
    }
  }

  textToConfluenceStorageFormat(text: string): string {
    const paragraphs = text
      .split(/\n\s*\n/)
      .filter((p) => p.trim())
      .map((p) => `<p>${p.trim().replace(/\n/g, '<br/>')}</p>`)
      .join('\n');

    const withTitles = paragraphs.replace(
      /^<p>(#{1,6})\s+(.+?)<\/p>$/gm,
      (match, hashes, title) => {
        const level = hashes.length;
        return `<h${level}>${title}</h${level}>`;
      },
    );

    return withTitles;
  }
}
