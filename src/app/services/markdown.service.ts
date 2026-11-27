import { Injectable } from '@angular/core';
import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js';
import DOMPurify from 'dompurify';

@Injectable({
  providedIn: 'root'
})
export class MarkdownService {
  private readonly markedInstance: Marked;

  constructor() {
    this.markedInstance = new Marked(
      markedHighlight({
        emptyLangClass: 'hljs',
        langPrefix: 'hljs language-',
        highlight(code, lang) {
          const language = hljs.getLanguage(lang) ? lang : 'plaintext';
          return hljs.highlight(code, { language }).value;
        }
      }),
      {
        gfm: true,
        breaks: true
      }
    );
  }

  /**
   * Convertit le markdown en HTML sécurisé sans jamais contourner le sanitizer d'Angular.
   */
  render(content: string): string {
    if (!content) return '';

    try {
      const rawHtml = this.markedInstance.parse(content) as string;
      // Nettoyage via DOMPurify en autorisant les classes et balises nécessaires pour le code et markdown
      return DOMPurify.sanitize(rawHtml, {
        ADD_ATTR: ['class', 'target', 'rel']
      });
    } catch {
      // Fallback sécurisé en cas d'erreur de parsing
      return DOMPurify.sanitize(content);
    }
  }
}
