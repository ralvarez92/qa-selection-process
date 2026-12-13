import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

export type SuiteKey = 'e2e' | 'api';

export interface TestRecord {
  suite: SuiteKey;
  spec: string;
  title: string;
  state: 'passed' | 'failed' | 'pending' | 'skipped';
  durationMs: number;
  executedAt: string;
}

export interface LatestRun {
  runId: string;
  tests: TestRecord[];
}

interface MatrixRow {
  id: string;
  title: string;
  type: 'Positivo' | 'Negativo';
  state: TestRecord['state'];
  durationMs: number;
  executedAt: string;
}

interface HistoryEntry {
  runId: string;
  executedAt: string;
  total: number;
  passed: number;
  failed: number;
}

interface SuiteState {
  rows: MatrixRow[];
  lastExecutedAt: string;
  history: HistoryEntry[];
}

type State = Partial<Record<SuiteKey, SuiteState>>;

const RESULTS_DIR = '.test-results';
const LATEST_FILE = `${RESULTS_DIR}/latest.json`;
const STATE_FILE = `${RESULTS_DIR}/state.json`;
const OUTPUT_FILE = 'docs/matriz-de-pruebas.md';
const HISTORY_LIMIT = 5;
const TIME_ZONE = 'America/Guayaquil';

const SUITE_TITLES: Record<SuiteKey, string> = {
  e2e: 'E2E (SauceDemo)',
  api: 'API (PetStore)',
};

const STATE_LABELS: Record<TestRecord['state'], string> = {
  passed: '✅ Pasó',
  failed: '❌ Falló',
  pending: '⏭️ Omitido',
  skipped: '⏭️ Omitido',
};

const NEGATIVE_SPEC = /(negative-cases|pet-negative)/;
const CASE_ID = /^((?:E2E|API)-\d+)\s*-\s*(.*)$/;

export function formatDate(iso: string): string {
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(iso));
  return parts;
}

function readJson<T>(file: string): T | undefined {
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as T) : undefined;
}

function toRow(test: TestRecord): MatrixRow {
  const leaf = test.title.split(' > ').pop() ?? test.title;
  const match = CASE_ID.exec(leaf);
  return {
    id: match?.[1] ?? 'SIN-ID',
    title: match?.[2] ?? leaf,
    type: NEGATIVE_SPEC.test(test.spec) ? 'Negativo' : 'Positivo',
    state: test.state,
    durationMs: test.durationMs,
    executedAt: test.executedAt,
  };
}

function mergeLatest(state: State, latest: LatestRun): State {
  const next: State = { ...state };
  for (const suite of ['e2e', 'api'] as SuiteKey[]) {
    const tests = latest.tests.filter((t) => t.suite === suite);
    if (tests.length === 0) continue;
    const rows = tests.map(toRow).sort((a, b) => a.id.localeCompare(b.id));
    const previous = next[suite];
    const history = (previous?.history ?? []).filter((h) => h.runId !== latest.runId);
    history.unshift({
      runId: latest.runId,
      executedAt: tests[0].executedAt,
      total: rows.length,
      passed: rows.filter((r) => r.state === 'passed').length,
      failed: rows.filter((r) => r.state === 'failed').length,
    });
    next[suite] = {
      rows,
      lastExecutedAt: tests[0].executedAt,
      history: history.slice(0, HISTORY_LIMIT),
    };
  }
  return next;
}

function renderSummary(state: State): string {
  const lines = [
    '| Suite | Total | ✅ Pasados | ❌ Fallidos | ⏭️ Omitidos | Última ejecución |',
    '|---|---|---|---|---|---|',
  ];
  for (const suite of ['e2e', 'api'] as SuiteKey[]) {
    const data = state[suite];
    if (!data) {
      lines.push(`| ${SUITE_TITLES[suite]} | - | - | - | - | Sin ejecutar |`);
      continue;
    }
    const count = (s: (r: MatrixRow) => boolean) => data.rows.filter(s).length;
    const passed = count((r) => r.state === 'passed');
    const failed = count((r) => r.state === 'failed');
    const skipped = data.rows.length - passed - failed;
    lines.push(
      `| ${SUITE_TITLES[suite]} | ${data.rows.length} | ${passed} | ${failed} | ${skipped} | ${formatDate(data.lastExecutedAt)} |`,
    );
  }
  return lines.join('\n');
}

function renderSuite(suite: SuiteKey, data?: SuiteState): string {
  const out = [`## ${SUITE_TITLES[suite]}`, ''];
  if (!data) return [...out, '_Esta suite aún no se ha ejecutado._', ''].join('\n');
  out.push(
    '| ID | Suite | Caso de prueba | Tipo | Resultado | Duración | Fecha y hora de ejecución |',
    '|---|---|---|---|---|---|---|',
  );
  for (const r of data.rows) {
    out.push(
      `| ${r.id} | ${suite.toUpperCase()} | ${r.title.replace(/\|/g, '\\|')} | ${r.type} | ${STATE_LABELS[r.state]} | ${(r.durationMs / 1000).toFixed(2)} s | ${formatDate(r.executedAt)} |`,
    );
  }
  out.push('', `### Historial reciente (${SUITE_TITLES[suite]})`, '');
  out.push('| Fecha y hora | Total | ✅ Pasados | ❌ Fallidos |', '|---|---|---|---|');
  for (const h of data.history) {
    out.push(`| ${formatDate(h.executedAt)} | ${h.total} | ${h.passed} | ${h.failed} |`);
  }
  out.push('');
  return out.join('\n');
}

export function generateMatrix(): void {
  mkdirSync(RESULTS_DIR, { recursive: true });
  mkdirSync('docs', { recursive: true });

  let state = readJson<State>(STATE_FILE) ?? {};
  const latest = readJson<LatestRun>(LATEST_FILE);
  if (latest) state = mergeLatest(state, latest);
  writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));

  const markdown = [
    '# Matriz de pruebas',
    '',
    `> Generada automáticamente por \`scripts/generate-test-matrix.ts\`. Fechas en ${TIME_ZONE} (UTC-05:00). No editar a mano.`,
    '',
    '## Resumen',
    '',
    renderSummary(state),
    '',
    renderSuite('e2e', state.e2e),
    renderSuite('api', state.api),
  ].join('\n');
  writeFileSync(OUTPUT_FILE, markdown);
}

if (process.argv[1] && /generate-test-matrix\.ts$/.test(process.argv[1])) {
  generateMatrix();
}
