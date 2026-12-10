import '@beekeeperstudio/plugin/dist/eventForwarder';
import { getConnectionInfo, openTab, runQuery, setTabTitle } from '@beekeeperstudio/plugin';
import { buildSearchQuery, isSupportedDb, MAX_RESULTS } from './sql';
import { buildStructureTabOptions } from './navigation';
import type { SupportedDb } from './sql';
import { setLocale, getLocale, translate, translateDOM } from './i18n';
import './style.css';

interface ColumnHit {
  schemaName: string;
  tableName: string;
  columnName: string;
  columnType: string;
}

const langToggle = document.querySelector<HTMLButtonElement>('#lang-toggle')!;
const input = document.querySelector<HTMLInputElement>('#search')!;
const rows = document.querySelector<HTMLTableSectionElement>('#rows')!;
const status = document.querySelector<HTMLParagraphElement>('#status')!;
const total = document.querySelector<HTMLSpanElement>('#total')!;
const connection = document.querySelector<HTMLSpanElement>('#connection')!;
const refresh = document.querySelector<HTMLButtonElement>('#refresh')!;
let supportedDatabase: SupportedDb | undefined;
let databaseName = '';
let databaseType = '';
let searchTimer: number | undefined;
let requestSerial = 0;

function syncLangToggle(): void {
  const active = getLocale();
  langToggle.checked = active === 'pt';
  langToggle.setAttribute('aria-label', translate('switchLanguage'));
}

function setMessage(message: string, isError = false): void {
  status.textContent = message;
  status.classList.toggle('error', isError);
}

function addCell(row: HTMLTableRowElement, value: string, className?: string): void {
  const cell = row.insertCell();
  cell.textContent = value;
  if (className) cell.className = className;
}

function showEmpty(message: string): void {
  rows.replaceChildren();
  const row = rows.insertRow();
  const cell = row.insertCell();
  cell.colSpan = 5;
  cell.className = 'empty';
  cell.textContent = message;
  total.textContent = '0';
}

function render(hits: ColumnHit[], hasMore: boolean): void {
  rows.replaceChildren();
  total.textContent = `${hits.length}${hasMore ? '+' : ''}`;
  if (!hits.length) {
    showEmpty(translate('noColumnsFound'));
    return;
  }

  for (const hit of hits) {
    const row = rows.insertRow();
    addCell(row, hit.schemaName);
    addCell(row, hit.tableName);
    addCell(row, hit.columnName, 'column-name');
    addCell(row, hit.columnType, 'datatype');
    const action = row.insertCell();
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'open-button';
    button.textContent = translate('structureButton');
    button.title = translate('openTableStructure', { table: hit.tableName });
    button.addEventListener('click', async () => {
      try {
        await openTab('tableStructure', buildStructureTabOptions(
          supportedDatabase!, hit.tableName, hit.schemaName, databaseName,
        ));
      } catch (error) {
        setMessage(translate('openTableError', { error: String(error) }), true);
      }
    });
    action.append(button);
  }
}

async function search(): Promise<void> {
  const currentSerial = ++requestSerial;
  const term = input.value.trim();
  if (!term) {
    showEmpty(translate('enterColumnName'));
    setMessage(translate('enterToSearch'));
    return;
  }
  if (!supportedDatabase) {
    setMessage(translate('dbNotSupported', { dbType: databaseType }), true);
    return;
  }

  setMessage(translate('searchingMetadata'));
  refresh.disabled = true;
  try {
    const response = await runQuery(buildSearchQuery(supportedDatabase, term));
    if (currentSerial !== requestSerial) return;
    if (response.error) throw new Error(String(response.error));
    const resultRows = response.results.flatMap((result) => result.rows || []);
    const hits: ColumnHit[] = resultRows.slice(0, MAX_RESULTS).map((row) => ({
      schemaName: String(row.schemaName ?? ''),
      tableName: String(row.tableName ?? ''),
      columnName: String(row.columnName ?? ''),
      columnType: String(row.columnType ?? ''),
    }));
    const hasMore = resultRows.length > MAX_RESULTS;
    render(hits, hasMore);
    setMessage(hasMore
      ? translate('maxResults', { max: MAX_RESULTS })
      : translate('resultsFound', { length: hits.length })
    );
  } catch (error) {
    if (currentSerial !== requestSerial) return;
    showEmpty(translate('metadataFailure'));
    const rawMessage = error instanceof Error ? error.message : String(error);
    const errorMessage = 
      rawMessage === 'O termo de pesquisa não pode ser vazio.'
      ? translate('emptySearchTerm')
      : rawMessage;
    setMessage(translate('genericError', { error: errorMessage }), true);
  } finally {
    if (currentSerial === requestSerial) refresh.disabled = false;
  }
}

function queueSearch(): void {
  window.clearTimeout(searchTimer);
  ++requestSerial;
  searchTimer = window.setTimeout(() => void search(), 250);
}

langToggle.addEventListener('change', () => {
  setLocale(langToggle.checked ? 'pt' : 'en');
  translateDOM();
  syncLangToggle();

  if (!supportedDatabase) {
    if (databaseType) {
      setMessage(translate('dbNotSupported', { dbType: databaseType }), true);
    } else {
      connection.textContent = translate('connectionUnavailable');
    }
    return;
  }

  if (input.value.trim()) {
    void search();
  } else {
    showEmpty(translate('enterColumnName'));
    setMessage(translate('enterToSearch'));
  }
})

input.addEventListener('input', queueSearch);
refresh.addEventListener('click', () => {
  window.clearTimeout(searchTimer);
  void search();
});

async function start(): Promise<void> {
  try {
    const info = await getConnectionInfo();
    connection.removeAttribute('data-i18n');
    connection.textContent = `${info.connectionName} · ${info.databaseName} · ${info.databaseType}`;
    databaseName = info.databaseName;
    if (isSupportedDb(info.databaseType)) {
      supportedDatabase = info.databaseType;
      setMessage(translate('enterToSearch'));
    } else {
      input.disabled = true;
      refresh.disabled = true;
      setMessage(translate('dbNotSupported', { dbType: info.databaseType }), true);
    }
    await setTabTitle('Column Finder');
    if (supportedDatabase && input.value.trim()) queueSearch();
  } catch (error) {
    connection.textContent = translate('connectionUnavailable');
    input.disabled = true;
    refresh.disabled = true;
    setMessage(translate('noAccessError', { error: String(error) }), true);
  }
}

translateDOM();
syncLangToggle();
void start();
