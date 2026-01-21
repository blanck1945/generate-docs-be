import {
  Controller,
  Post,
  Get,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import { ConfluenceService } from './confluence.service';
import { GeminiService } from './gemini.service';
import { GetPagesDto } from './dto/get-pages.dto';
import { CreatePageDto } from './dto/create-page.dto';

@ApiTags('confluence')
@Controller('api/confluence')
export class ConfluenceController {
  constructor(
    private readonly confluenceService: ConfluenceService,
    private readonly geminiService: GeminiService,
  ) {}

  @Post('get-pages')
  @Get('get-pages')
  @ApiOperation({
    summary: 'Obtener páginas de Confluence',
    description: 'Obtiene las páginas de un espacio de Confluence. Si se proporciona parentPageId, obtiene las páginas hijas de esa página.',
  })
  @ApiBody({ type: GetPagesDto })
  @ApiResponse({
    status: 200,
    description: 'Páginas obtenidas exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        pages: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', example: '123456' },
              title: { type: 'string', example: 'Mi Página' },
              type: { type: 'string', example: 'page' },
              _links: { type: 'object' },
              children: { type: 'object' },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Error al obtener páginas',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        error: { type: 'string', example: 'Error al obtener páginas' },
      },
    },
  })
  async getPages(@Body() body: GetPagesDto) {
    try {
      // Ignorar valores de ejemplo y usar valores por defecto
      let baseUrl = body.baseUrl?.trim();
      if (!baseUrl || baseUrl === 'https://tu-empresa.atlassian.net' || baseUrl === '') {
        baseUrl = 'https://phantom990.atlassian.net';
      }
      
      let spaceKey = body.spaceKey?.trim();
      if (!spaceKey || spaceKey === '' || spaceKey === 'SPACE') {
        spaceKey = '~71202005bfad9e106c44a79a2fce845625682e';
      }
      
      // Solo usar parentPageId si es un valor válido (no el ejemplo)
      const parentPageId = body.parentPageId && body.parentPageId !== '123456' && body.parentPageId.trim() !== '' 
        ? body.parentPageId.trim() 
        : undefined;
      
      const pages = await this.confluenceService.getPages(
        baseUrl,
        spaceKey,
        parentPageId,
      );

      return {
        success: true,
        pages,
      };
    } catch (error: any) {
      throw new HttpException(
        {
          success: false,
          error: error.message || 'Error al obtener páginas',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('create-page')
  @ApiOperation({
    summary: 'Crear página en Confluence',
    description: 'Crea una nueva página en Confluence. El texto se procesa con Gemini AI para mejorar el formato antes de crear la página.',
  })
  @ApiBody({ type: CreatePageDto })
  @ApiResponse({
    status: 200,
    description: 'Página creada exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        pageId: { type: 'string', example: '123456' },
        pageUrl: { type: 'string', example: 'https://phantom990.atlassian.net/wiki/spaces/~71202005bfad9e106c44a79a2fce845625682e/pages/123456' },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Error al crear página',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        error: { type: 'string', example: 'Error al crear página' },
      },
    },
  })
  async createPage(@Body() body: CreatePageDto) {
    try {
      const { text, confluenceConfig } = body;

      // Ignorar valores de ejemplo y usar valores por defecto
      let baseUrl = confluenceConfig?.baseUrl?.trim();
      if (!baseUrl || baseUrl === 'https://tu-empresa.atlassian.net' || baseUrl === '') {
        baseUrl = 'https://phantom990.atlassian.net';
      }
      
      let spaceKey = confluenceConfig?.spaceKey?.trim();
      if (!spaceKey || spaceKey === '' || spaceKey === 'SPACE') {
        spaceKey = '~71202005bfad9e106c44a79a2fce845625682e';
      }
      
      const title = confluenceConfig?.title?.trim() || 'Nueva Página';
      
      // Solo usar parentPageId si es un valor válido (no el ejemplo)
      const parentPageId = confluenceConfig?.parentPageId && 
        confluenceConfig.parentPageId !== '123456' && 
        confluenceConfig.parentPageId.trim() !== ''
        ? confluenceConfig.parentPageId.trim()
        : undefined;

      // Paso 1: Procesar el texto con Gemini
      const processedText = await this.geminiService.processText(text);

      // Paso 2: Convertir a formato Confluence Storage Format
      const confluenceHtml =
        this.geminiService.textToConfluenceStorageFormat(processedText);

      // Paso 3: Crear la página en Confluence
      const result = await this.confluenceService.createPage(
        baseUrl,
        spaceKey,
        title,
        confluenceHtml,
        parentPageId,
      );

      return {
        success: true,
        pageId: result.id,
        pageUrl: result.url,
      };
    } catch (error: any) {
      throw new HttpException(
        {
          success: false,
          error: error.message || 'Error al crear página',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
