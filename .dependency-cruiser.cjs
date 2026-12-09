/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'domain-is-pure',
      severity: 'error',
      comment: 'domain/ imports nothing from app, infra, config or http',
      from: { path: '^src/domain' },
      to: { path: '^src/(app|infra|config)' },
    },
    {
      name: 'use-case-no-infra',
      severity: 'error',
      comment: 'use-case.ts and ports.ts never import infra/config or the DB',
      from: { path: '^src/app/.+/(use-case|ports)\\.ts$' },
      to: { path: '^src/(infra|config)' },
    },
    {
      name: 'infra-no-app',
      severity: 'error',
      comment: 'infra/ never imports app/',
      from: { path: '^src/infra' },
      to: { path: '^src/app' },
    },
    {
      name: 'lib-is-dependency-free',
      severity: 'error',
      comment: 'lib/ imports nothing from the project',
      from: { path: '^src/lib' },
      to: { path: '^src/(app|domain|infra|config|boot)' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
  },
};
