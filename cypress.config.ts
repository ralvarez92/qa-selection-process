import { defineConfig } from 'cypress';
import { mkdirSync, writeFileSync } from 'node:fs';
import { generateMatrix, LatestRun, TestRecord } from './scripts/generate-test-matrix';

const RESULTS_DIR = '.test-results';

export default defineConfig({
  e2e: {
    baseUrl: 'https://www.saucedemo.com',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    video: true,
    screenshotOnRunFailure: true,
    defaultCommandTimeout: 8000,
    retries: { runMode: 1, openMode: 0 },
    expose: { apiUrl: 'https://petstore.swagger.io/v2' },
    setupNodeEvents(on) {
      on('after:run', (results) => {
        if (!('runs' in results)) return;
        const tests: TestRecord[] = [];
        for (const run of results.runs) {
          const suite = run.spec.relative.replace(/\\/g, '/').includes('/api/') ? 'api' : 'e2e';
          for (const test of run.tests) {
            tests.push({
              suite,
              spec: run.spec.relative,
              title: test.title.join(' > '),
              state: test.state as TestRecord['state'],
              durationMs: test.duration,
              executedAt: run.stats.startedAt ?? results.startedTestsAt,
            });
          }
        }
        const latest: LatestRun = { runId: results.startedTestsAt, tests };
        mkdirSync(RESULTS_DIR, { recursive: true });
        writeFileSync(`${RESULTS_DIR}/latest.json`, JSON.stringify(latest, null, 2));
        generateMatrix();
      });
    },
  },
});
