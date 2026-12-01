# Teste do Pipeline

Validacao do fluxo de geracao sem LLM.

## Funcionalidades

- Branch no GitHub
- Preview na Vercel

## Executar localmente

```bash
npm install
cp .env.example .env.local
# preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm run dev
```

## Banco de dados

Aplique `supabase/migrations/0001_create_todos.sql` no SQL Editor do Supabase.
A tabela `todos` usa Row Level Security: cada usuario ve apenas seus proprios registros.
