export type Locale = 'pt' | 'en'

const translations = {
    en: {
        // Dynamic UI & Search Status (main.ts)
        noColumnsFound: 'No columns were found for this search.',
        structureButton: 'Structure ↗',
        openTableStructure: 'Open Structure of {table}',
        enterColumnName: 'Enter a column name to begin.',
        enterToSearch: 'Enter part of a column name to search.',
        dbNotSupported: 'Connection for {dbType} is not supported. Please use PostgreSQL, MySQL, MariaDB, or SQL Server.',
        searchingMetadata: 'Searchign database metadata...',
        maxResults: 'More than {max} matches. Refine you search.',
        resultsFound: '{length} column(s) found. Click Structure to open the table.',
        metadataFailure: 'Metadata query failure.',
        connectionUnavailable: 'Connection Unavailable',

        // Error messages (main.ts)
        openTableError: 'Could not open table: {error}',
        genericError: 'Error: {error}',
        noAccessError: 'Unable to access the connection: {error}',

        // Error messages (sql.ts)
        emptySearchTerm: 'Search term cannot be empty.',
        
        // HTML static elements (index.html)
        subhead: 'Find columns across all tables and views, without having to open each entity.',
        connecting: 'Connecting...',
        switchLanguage: 'Mudar idioma para Português',
        searchColumnsAria: 'Search columns',
        columnNameLabel: 'Column name',
        searchPlaceholder: 'e.g., gcrCodeGuide',
        refreshButton: 'Refresh',
        refreshTitle: 'Repeat search',
        refreshAria: 'Refresh results',
        initialStatus: 'Type part of a column name to search.',
        searchResultsAria: 'Search results',
        resultsHeading: 'Results',
        colSchema: 'Schema',
        colTableView: 'Table / View',
        colColumn: 'Column',
        colType: 'Type',
        colAction: 'Action',
        initialEmpty: 'Enter a column name to get started.',
        footerNote: 'Read-only · PostgreSQL / MySQL / MariaDB / SQL Server · Up to 500 results per search',
    },
    pt: {
        // Interface dinâmica e status de busca (main.ts)
        noColumnsFound: 'Nenhuma coluna encontrada para este termo.',
        structureButton: 'Estrutura ↗',
        openTableStructure: 'Abrir estrutura de {table}',
        enterColumnName: 'Digite o nome de uma coluna para começar.',
        enterToSearch: 'Digite parte do nome de uma coluna para pesquisar.',
        dbNotSupported: 'Conexão {dbType} ainda não suportada. Use PostgreSQL, MySQL, MariaDB, ou SQL Server.',
        searchingMetadata: 'Pesquisando metadados do banco...',
        maxResults: `Mais de {max} correspondências. Refine a pesquisa.`,
        resultsFound: '{length} coluna(s) encontrada(s). Clique em Estrutura para abrir a tabela.',
        metadataFailure: 'Falha na consulta de metadados.',
        connectionUnavailable: 'Conexão indisponível',

        // Mensagens de erro (main.ts)
        openTableError: 'Não foi possível abrir a tabela: {error}',
        noAccessError: 'Não foi possível acessar a conexão: {error}',
        genericError: 'Erro: {error}',

        // Error messages (sql.ts)
        emptySearchTerm: 'O termo de pesquisa não pode ser vazio.',

        // Elementos HTML estáticos (index.html)
        subhead: 'Encontre colunas em todas as tabelas e views, sem abrir cada entidade.',
        connecting: 'Conectando...',
        switchLanguage: 'Switch language to English',
        searchColumnsAria: 'Pesquisar colunas',
        columnNameLabel: 'Nome da coluna',
        searchPlaceholder: 'Ex.: gcrGuiaCodigo',
        refreshButton: 'Atualizar',
        refreshTitle: 'Repetir busca',
        refreshAria: 'Atualizar resultados',
        initialStatus: 'Digite parte do nome de uma coluna para pesquisar.',
        searchResultsAria: 'Resultados da busca',
        resultsHeading: 'Resultados',
        colSchema: 'Schema',
        colTableView: 'Tabela / View',
        colColumn: 'Coluna',
        colType: 'Tipo',
        colAction: 'Ação',
        initialEmpty: 'Digite o nome de uma coluna para começar.',
        footerNote: 'Somente leitura · PostgreSQL / MySQL / MariaDB / SQL Server · Até 500 resultados por pesquisa',
    }
} as const;

export type TranslationKey = keyof typeof translations.en;

function detectLocale(): Locale {
    const saved = localStorage.getItem('plugin_locale') as Locale | null;
    if (saved === 'pt' || saved === 'en') return saved;

    const browserLang = (navigator.languages?.[0] || navigator.language || 'en').toLowerCase();
    return browserLang.startsWith('pt') ? 'pt' : 'en';
}

let currentLocale: Locale = detectLocale();

export function setLocale(locale: Locale) {
    currentLocale = locale;
    localStorage.setItem('plugin_locale', locale);
}

export function getLocale(): Locale {
    return currentLocale;
}

export function translate(key: TranslationKey, params?: Record<string, string | number>): string {
  let text: string = translations[currentLocale][key] || translations.en[key];

  if (params) {
    for (const [paramKey, value] of Object.entries(params)) {
      text = text.replaceAll(`{${paramKey}}`, String(value));
    }
  }

  return text;
}

export function translateDOM(): void {
  document.documentElement.lang = currentLocale === 'pt' ? 'pt-BR' : 'en';

  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n as TranslationKey;
    if (key) el.textContent = translate(key);
  });

  document.querySelectorAll<HTMLInputElement>('[data-i18n-placeholder]').forEach((el) => {
    const key = el.dataset.i18nPlaceholder as TranslationKey;
    if (key) el.placeholder = translate(key);
  });

  document.querySelectorAll<HTMLElement>('[data-i18n-title]').forEach((el) => {
    const key = el.dataset.i18nTitle as TranslationKey;
    if (key) el.title = translate(key);
  });

  document.querySelectorAll<HTMLElement>('[data-i18n-aria]').forEach((el) => {
    const key = el.dataset.i18nAria as TranslationKey;
    if (key) el.setAttribute('aria-label', translate(key));
  });
}