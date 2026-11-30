# Supfy MVP

[![CI](https://github.com/helisondias07/supfy-mvp/actions/workflows/ci.yml/badge.svg)](https://github.com/helisondias07/supfy-mvp/actions/workflows/ci.yml) ![License: MIT](https://img.shields.io/badge/license-MIT-green)

MVP demonstrativo: mensagens de pedido em texto livre viram itens estruturados e são validadas por um **catálogo sintético** (produto, unidade, preço e estoque). A interpretação é **determinística**. Integração **opcional** com n8n via webhook autenticado.

Não há dados pessoais, resultados de piloto nem métricas de negócio reais neste repositório.

## O que está implantado

- **Demo pública:** https://supfy-mvp.vercel.app (build deste repositório, sem backend de produção).
- **Dados:** catálogo, clientes e pedidos são sintéticos e vivem na sessão do navegador.
- **n8n:** opcional. Sem `N8N_WEBHOOK_URL`, o parser local assume e a UI mostra o motivo do fallback.
- **Não faz:** não envia mensagem por WhatsApp, não confirma pedido em ERP nem baixa estoque real.
- **Cenários verificados:** os quatro cenários abaixo são checados por `npm test` na transcrição
  automática (`src/lib/__tests__/demo-transcript.test.ts`).

| Cenário | Mensagem | Resultado esperado |
| --- | --- | --- |
| Pedido válido | 5 caixas de leite, 10 refrigerantes 2L e 10 kg de arroz | 3 itens validados; total vem do catálogo; fila de revisão vazia |
| Exceções mistas | 20 caixas de leite sem lactose e 5 fardos de água | Água validada; leite sem lactose em revisão (fora do catálogo) |
| Estoque insuficiente | 200 refrigerantes 2L | Item bloqueado; a quantidade pedida não é confirmada |
| Unidade divergente | 3 kg de leite integral | Item em revisão humana por unidade fora do catálogo |

## Caso de automação sem LLM

O problema: pedido em texto livre erra item, unidade e preço. A decisão de projeto foi não colocar
um LLM no caminho crítico. O fluxo tem quatro passos determinísticos:

1. **Parser** (`src/lib/order-parser.ts`): regex e normalização de unidade, sem chamada externa.
2. **Catálogo** (`src/lib/catalog-data.ts`): preço, unidade e estoque são a fonte; o parser não
   decide valores.
3. **Validação** (`src/lib/order-validation.ts`): cada item vira `Validado`, `Estoque insuficiente`,
   `Produto não encontrado` ou `Revisão humana`.
4. **Operador**: só item validado pode ser confirmado; exceção vai para a fila local.

O n8n, quando configurado, repete o mesmo contrato (`docs/n8n-setup.md`); se ele falhar ou der
timeout, o parser local assume e a UI marca `fallbackReason`. Nenhum caminho confirma pedido sozinho.
Limites: linguagem muito fora dos padrões cobertos pelos testes erra; estoque e pedidos morrem com a
aba; não há métrica de tempo ou retrabalho medida neste repositório.

## Problema de negócio

Pedidos chegam por mensagem, com quantidade, apelido de produto e unidade informal. Conferir isso na mão gera retrabalho. O recorte deste case é: estruturar a mensagem, recusar o que o catálogo não confirma e deixar exceção com operador.

## Demo local

```bash
npm install
npm test
npm run demo
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

1. Use **Pedido válido** → Interpretar → Confirmar itens válidos (estoque da sessão cai).
2. Use **Exceções mistas** → Enviar exceções para revisão (fila local, sem mensagem externa).
3. Use **Payload WhatsApp demo** para exercitar `POST /api/inbound/whatsapp` (envelope sintético).
4. `GET /api/health` mostra se `N8N_WEBHOOK_URL` está definida. Isso **não** dispara o workflow.

Há um GIF antigo em `docs/demo.gif`. A fonte de verdade do comportamento atual é a UI + `npm run demo`.

Arquitetura detalhada: [`docs/architecture.md`](docs/architecture.md). n8n: [`docs/n8n-setup.md`](docs/n8n-setup.md).

## Como o sistema decide

```
Browser → POST /api/orders
        → n8n (opcional, 15s, header de segredo, X-Idempotency-Key)
        → ou parser local
        → UI valida preço/unidade/estoque
        → confirmação em memória ou fila de revisão
```

- **Não é LLM.** Parser TypeScript e o node Code do n8n usam as mesmas regras (contrato coberto por teste).
- **n8n não confirma pedido.** Retry do webhook não baixa estoque.
- Fallback para o parser local é **explícito** na UI (`fallbackReason`). `N8N_DISABLE_FALLBACK=true` desliga o fallback.

## Recursos

- Simulador de mensagem com cenários sintéticos.
- Validação: Validado, Estoque insuficiente, Produto não encontrado, Revisão humana, Confirmado.
- Fila de revisão humana na sessão (sessionStorage).
- Histórico temporário de pedidos confirmados.
- Edição de preço no catálogo sintético.
- `POST /api/inbound/whatsapp` e verificação `hub.challenge` com token de demo.
- Workflow n8n versionado: validação de entrada, ramo de erro 4xx sem `throw`, interpretação alinhada ao parser.

## Tecnologias neste repositório

- Next.js 16, React 19, TypeScript, Tailwind CSS
- Vitest e GitHub Actions
- n8n via JSON importável + HTTP opcional

Não fazem parte do caminho de produção deste projeto: Postgres, Prisma, Redis, FastAPI, RAG, Playwright e integração real de WhatsApp. A demo na Vercel é pública e sintética.

## Variáveis de ambiente

Veja `.env.example`. Nunca commite `.env.local` nem segredos reais.

## Scripts

| Comando | Função |
| --- | --- |
| `npm run dev` | App local |
| `npm test` | Vitest (parser, validação, API, n8n, WhatsApp demo, transcrição) |
| `npm run demo` | Reexecuta a transcrição dos cenários sintéticos |
| `npm run lint` | ESLint |
| `npm run build` | Build de produção |

## Competências demonstradas por código

| Competência | Onde está |
| --- | --- |
| Next.js / React / TypeScript / Tailwind | `src/app`, `src/components` |
| Rota REST, validação 400, timeout 15s, type guards, fallback | `src/lib/process-order.ts`, `src/app/api/orders/route.ts` |
| Automação n8n versionável, contrato, retry seguro | `n8n/`, `src/lib/n8n-runner.ts`, `src/lib/__tests__/n8n-workflow.test.ts` |
| Formato de entrada WhatsApp Cloud API (simulado) | `src/lib/whatsapp-inbound.ts`, `src/app/api/inbound/whatsapp/route.ts` |
| Testes e CI | `src/lib/__tests__`, `.github/workflows/ci.yml` |
| UX operacional de e-commerce (catálogo, exceção, confirmação) | `src/app/page.tsx`, fila de revisão |

## Provas e limitações

**Executado neste ambiente de desenvolvimento**

- `npm test`, `npm run lint`, `npm run demo` e `npm run build` (quando relatados no PR).
- Parser e workflow n8n rodados **em processo Node**, sem instância n8n.
- App local para conferir o fluxo da UI, se o ambiente permitir.

**Não executado de propósito**

- Publicação/deploy, Vercel de produção, Docker Compose de n8n.
- Disparo de webhook em n8n real.
- Envio de WhatsApp, e-mail ou Slack.
- Qualquer conta, credencial ou `.env` real.

**Limitações honestas**

- Estoque e pedidos morrem com a aba.
- Catálogo e clientes são sintéticos (`Cliente Demo A`).
- O parser erra em linguagem muito fora dos padrões cobertos pelos testes.
- Handshake WhatsApp usa token de demonstração, sem validação de assinatura Meta.