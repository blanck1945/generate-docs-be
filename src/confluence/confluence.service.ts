import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class ConfluenceService {
  private readonly logger = new Logger(ConfluenceService.name);
  private readonly baseUrl: string;
  private readonly email: string;
  private readonly apiToken: string;

  constructor(private configService: ConfigService) {
    this.baseUrl = this.configService.get<string>('CONFLUENCE_BASE_URL') || '';
    this.email = this.configService.get<string>('CONFLUENCE_EMAIL') || '';
    this.apiToken = this.configService.get<string>('CONFLUENCE_API_TOKEN') || '';
  }

  private getAuth(): string {
    if (!this.email || !this.apiToken) {
      throw new Error(
        'Credenciales de Confluence no configuradas. Por favor, configura CONFLUENCE_EMAIL y CONFLUENCE_API_TOKEN en las variables de entorno.',
      );
    }
    return Buffer.from(`${this.email}:${this.apiToken}`).toString('base64');
  }

  private getAxiosInstance(baseUrl: string): AxiosInstance {
    if (!baseUrl) {
      throw new Error(
        'Base URL de Confluence no configurada. Por favor, configura CONFLUENCE_BASE_URL en las variables de entorno o proporciona baseUrl en el request.',
      );
    }
    return axios.create({
      baseURL: baseUrl,
      headers: {
        Authorization: `Basic ${this.getAuth()}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async getPages(
    baseUrl: string,
    spaceKey: string,
    parentPageId?: string,
  ): Promise<any> {
    try {
      // Usar baseUrl del parámetro o el de las variables de entorno
      const finalBaseUrl = baseUrl || this.baseUrl;
      if (!finalBaseUrl) {
        throw new Error(
          'Base URL de Confluence no proporcionada. Configura CONFLUENCE_BASE_URL en las variables de entorno o proporciona baseUrl en el request.',
        );
      }
      const axiosInstance = this.getAxiosInstance(finalBaseUrl);
      let url: string;
      let params: any = {};

      // Si hay parentPageId, obtener hijos de esa página
      if (parentPageId) {
        url = `/wiki/rest/api/content/${parentPageId}/child/page`;
        params = {
          expand: 'children.page',
          limit: 100,
        };
      } else {
        // Obtener todas las páginas del espacio (solo raíz, sin padre)
        url = `/wiki/rest/api/content`;
        params = {
          expand: 'children.page',
          limit: 100,
          type: 'page',
        };
        
        // Para espacios personales (que empiezan con ~), usar spaceId en lugar de spaceKey
        if (spaceKey.startsWith('~')) {
          params.spaceId = spaceKey;
        } else {
          params.spaceKey = spaceKey;
        }
      }

      const response = await axiosInstance.get(url, { params });

      let pages = response.data.results || [];

      // Si no hay parentPageId, filtrar solo páginas raíz (sin ancestros)
      if (!parentPageId) {
        pages = pages.filter(
          (page: any) => !page.ancestors || page.ancestors.length === 0,
        );
      }

      return pages.map((page: any) => ({
        id: page.id,
        title: page.title,
        type: page.type,
        _links: page._links,
        children: page.children ||
          (page._expandable?.children
            ? { page: { results: [] } }
            : undefined),
      }));
    } catch (error: any) {
      this.logger.error('Error getting Confluence pages:', error);
      this.logger.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        url: error.config?.url,
        baseURL: error.config?.baseURL,
      });
      throw new Error(
        error.response?.data?.message ||
          error.response?.data?.errorMessage ||
          error.message ||
          'Error al obtener páginas',
      );
    }
  }

  async createPage(
    baseUrl: string,
    spaceKey: string,
    title: string,
    htmlContent: string,
    parentPageId?: string,
  ): Promise<{ id: string; url: string }> {
    try {
      // Usar baseUrl del parámetro o el de las variables de entorno
      const finalBaseUrl = baseUrl || this.baseUrl;
      if (!finalBaseUrl) {
        throw new Error(
          'Base URL de Confluence no proporcionada. Configura CONFLUENCE_BASE_URL en las variables de entorno o proporciona baseUrl en el request.',
        );
      }
      const axiosInstance = this.getAxiosInstance(finalBaseUrl);

      const pagePayload: any = {
        type: 'page',
        title: title,
        space: {},
        body: {
          storage: {
            value: htmlContent,
            representation: 'storage',
          },
        },
      };

      // Para espacios personales (que empiezan con ~), usar id en lugar de key
      if (spaceKey.startsWith('~')) {
        pagePayload.space.id = spaceKey;
      } else {
        pagePayload.space.key = spaceKey;
      }

      if (parentPageId) {
        pagePayload.ancestors = [{ id: parentPageId }];
      }

      const response = await axiosInstance.post(
        `/wiki/rest/api/content`,
        pagePayload,
      );

      const pageId = response.data.id;
      const pageUrl = `${finalBaseUrl}${response.data._links.webui}`;

      return { id: pageId, url: pageUrl };
    } catch (error: any) {
      this.logger.error('Error creating Confluence page:', error);
      this.logger.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        url: error.config?.url,
        baseURL: error.config?.baseURL,
      });
      throw new Error(
        error.response?.data?.message ||
          error.response?.data?.errorMessage ||
          error.message ||
          'Error al crear página',
      );
    }
  }
}
