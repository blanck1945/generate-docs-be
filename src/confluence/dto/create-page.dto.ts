import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class ConfluenceConfigDto {
  @ApiPropertyOptional({
    description: 'URL base de Confluence (por defecto: https://phantom990.atlassian.net)',
    example: 'https://phantom990.atlassian.net',
    default: 'https://phantom990.atlassian.net',
  })
  baseUrl?: string;

  @ApiPropertyOptional({
    description: 'Clave del espacio de Confluence (por defecto: ~71202005bfad9e106c44a79a2fce845625682e)',
    example: '~71202005bfad9e106c44a79a2fce845625682e',
    default: '~71202005bfad9e106c44a79a2fce845625682e',
  })
  spaceKey?: string;

  @ApiProperty({
    description: 'Título de la página a crear',
    example: 'Mi Nueva Página',
  })
  title: string;

  @ApiPropertyOptional({
    description: 'ID de la página padre (opcional, para crear como subpágina)',
    example: '123456',
  })
  parentPageId?: string;
}

export class CreatePageDto {
  @ApiProperty({
    description: 'Texto a procesar y convertir en página de Confluence',
    example: '# Título\n\nEste es el contenido de la página...',
  })
  text: string;

  @ApiProperty({
    description: 'Configuración de Confluence para crear la página',
    type: ConfluenceConfigDto,
  })
  confluenceConfig: ConfluenceConfigDto;
}
