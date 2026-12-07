import type { CodegenConfig } from '@graphql-codegen/cli'

// Types are generated from the real KÉ NON schema (schema/kenon.graphql).
// Any query that does not match the backend fails `npm run codegen`.
const config: CodegenConfig = {
  schema: 'schema/kenon.graphql',
  documents: ['src/**/*.{ts,tsx}', '!src/gql/**/*'],
  ignoreNoDocuments: true,
  generates: {
    './src/gql/': {
      preset: 'client',
      presetConfig: { fragmentMasking: false },
      config: {
        documentMode: 'string',
        enumsAsTypes: true,
        onlyOperationTypes: true,
        useTypeImports: true,
        scalars: {
          Date: 'string',
          DateTime: 'string',
          UUID: 'string',
          JSONString: 'string',
          ParsedJSONString: 'string',
          GenericScalar: 'unknown',
          Decimal: 'string',
          TruncatedType: 'unknown',
        },
      },
    },
  },
}
export default config
