export interface FaqItem {
  q: string;
  a: string; // plain text or simple inline markdown
}

export interface ArticleContent {
  /** Markdown body. Rendered through the existing marked pipeline. */
  body: string;
  /** Structured FAQ (also powers the FAQPage JSON-LD). */
  faq: FaqItem[];
  /** Updated date in ISO format, surfaced on the page and in metadata. */
  updated?: string;
}
