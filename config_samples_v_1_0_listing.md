# ConfigSamples_v1.0 — Text Listing

> This file lists the suggested config files and canonical contents to copy into your repo. Keep real secrets out; use placeholders.

---

## 1) .editorconfig
```
root = true
[*]
charset = utf-8
end_of_line = lf
insert_final_newline = true
indent_style = space
indent_size = 2
trim_trailing_whitespace = true

[*.{php,blade.php}]
indent_size = 4
```

## 2) .gitattributes
```
* text=auto eol=lf
*.png binary
*.jpg binary
*.jpeg binary
*.pdf binary
```

## 3) .gitignore (essentials)
```
/vendor/
/node_modules/
/.env
/.env.*
/.DS_Store
/coverage/
/build/
/dist/
/public/storage
/storage/*.key
```

## 4) commitlint.config.js
```
module.exports = { extends: ['@commitlint/config-conventional'] };
```

## 5) pint.json (Laravel Pint)
```
{
  "preset": "laravel",
  "rules": {
    "ordered_imports": true,
    "single_quote": true
  }
}
```

## 6) phpstan.neon
```
parameters:
  level: 6
  paths:
    - api/app
    - api/tests
  checkGenericClassInNonGenericObjectType: false
  checkMissingIterableValueType: false
includes:
  - vendor/nunomaduro/larastan/extension.neon
```

## 7) .eslintrc.json (mobile)
```
{
  "root": true,
  "env": { "es2021": true, "node": true, "jest": true },
  "extends": ["@react-native-community", "plugin:@typescript-eslint/recommended", "prettier"],
  "parser": "@typescript-eslint/parser",
  "plugins": ["@typescript-eslint"],
  "rules": {
    "@typescript-eslint/no-explicit-any": "warn"
  }
}
```

## 8) .prettierrc
```
{
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "semi": true
}
```

## 9) tsconfig.json (mobile)
```
{
  "compilerOptions": {
    "target": "es2020",
    "module": "esnext",
    "jsx": "react",
    "strict": true,
    "skipLibCheck": true,
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "noEmit": true,
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }
  },
  "include": ["src"],
  "exclude": ["node_modules", "**/build/**"]
}
```

## 10) docker-compose.yml (full sample already in RepoSetup)
- Reuse from **RepoSetup_v1.0.md** Section 3; adjust ports if conflicts.

## 11) devcontainer.json (optional)
```
{
  "name": "MAP-HMS",
  "dockerComposeFile": "docker-compose.yml",
  "service": "db",
  "workspaceFolder": "/workspaces/map-hms",
  "features": {"ghcr.io/devcontainers/features/node:1": {}, "ghcr.io/devcontainers/features/php:1": {}},
  "postCreateCommand": "make setup"
}
```

## 12) Husky hooks (optional)
```
# .husky/pre-commit
npm run -w mobile lint && npm run -w mobile test && cd api && ./vendor/bin/pint && php artisan test

# .husky/commit-msg
npx commitlint --edit $1
```

## 13) README.md (skeleton)
```
# MAP-HMS

Monorepo for the MAP Hostel Management System.

## Quickstart
1) make setup
2) make api
3) make mobile

## Docs
See /docs for PRD, ERD, API, Security Plan, and more.
```

---

## 14) Makefile (already in RepoSetup)
- Use the **Makefile** from RepoSetup; extend with `typecheck`, `e2e`, `export-demo` as you grow.

---

## 15) S3 Bucket Policy (prod) — example snippet
```
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyNonHttps",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:*",
      "Resource": ["arn:aws:s3:::map-hms-prod/*", "arn:aws:s3:::map-hms-prod"],
      "Condition": {"Bool": {"aws:SecureTransport": "false"}}
    }
  ]
}
```

---

## 16) GitHub Workflows (file names only)
- `.github/workflows/api-ci.yml`  
- `.github/workflows/mobile-ci.yml`  
- `.github/workflows/deploy-staging.yml`  
- `.github/workflows/deploy-prod.yml`

> Create these using the patterns from **RepoSetup_v1.0.md**.

