export type Lang =
  | 'json'
  | 'yaml'
  | 'toml'
  | 'xml'
  | 'csv'
  | 'ini'
  | 'markdown'
  | 'html'
  | 'sql'
  | 'css'
  | 'typescript'
  | 'go'
  | 'rust'
  | 'python'
  | 'javascript'
  | 'shell'
  | 'plaintext';

export type Category = 'format' | 'code' | 'schema' | 'api' | 'encode' | 'time';

export interface ConverterOptionBase {
  id: string;
  label: string;
  description?: string;
}
export interface BooleanOption extends ConverterOptionBase {
  type: 'boolean';
  default: boolean;
}
export interface SelectOption extends ConverterOptionBase {
  type: 'select';
  default: string;
  choices: { value: string; label: string }[];
}
export interface NumberOption extends ConverterOptionBase {
  type: 'number';
  default: number;
  min?: number;
  max?: number;
}
export type ConverterOption = BooleanOption | SelectOption | NumberOption;

export interface ConvertError {
  message: string;
  line?: number;
  column?: number;
}

export interface ConvertResult {
  output: string;
  warnings?: string[];
  error?: ConvertError;
}

export interface ConverterExample {
  label: string;
  input: string;
}

export type ConvertFn = (
  input: string,
  opts: Record<string, unknown>
) => Promise<ConvertResult> | ConvertResult;

export interface DownloadFormat {
  label: string;
  ext: string;
  mime: string;
  generate: (input: string, opts: Record<string, unknown>) => Promise<Blob>;
}

export interface Converter {
  /** URL slug, e.g. "json-to-yaml" */
  id: string;
  category: Category;
  title: string;
  /** Short headline for cards / lists */
  blurb: string;
  /** Full meta description for SEO */
  description: string;
  keywords?: string[];
  /** Monaco language for the input editor */
  fromLang: Lang;
  /** Monaco language for the output editor */
  toLang: Lang;
  /** Friendly labels for input/output panes */
  fromLabel: string;
  toLabel: string;
  /** Whether the converter can swap input and output (uses opposite converter id) */
  swapWith?: string;
  options?: ConverterOption[];
  examples: ConverterExample[];
  /** Markdown body shown below the editor for SEO content */
  article?: string;
  related?: string[];
  convert: ConvertFn;
  /** File types accepted for upload, e.g. '.docx,.doc' */
  uploadAccept?: string;
  /** Convert uploaded binary file to text input */
  uploadConvert?: (file: File) => Promise<string>;
  /** Available download formats (DOCX, PDF, etc.) */
  downloadFormats?: DownloadFormat[];
}
