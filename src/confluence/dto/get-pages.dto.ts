import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GetPagesDto {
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

  @ApiPropertyOptional({
    description: 'ID de la página padre (opcional, para obtener páginas hijas). Dejar vacío para obtener páginas raíz.',
    example: '',
  })
  parentPageId?: string;
}
