import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  { ignores: ['node_modules', '.test-results', 'cypress/videos', 'cypress/screenshots'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  {
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "CallExpression[callee.object.name='cy'][callee.property.name='wait'][arguments.0.type='Literal']",
          message: 'Fixed waits are not allowed; use assertions and retries.',
        },
      ],
    },
  },
);
