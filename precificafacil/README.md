# PrecificaFácil
App gratuito (PWA, funciona em Android e iOS, offline) que ensina a precificar produtos caseiros.

**Custo** = insumos + gás/energia + (horas × valor da hora) · **Preço** = custo por unidade ÷ (1 − margem)

## Rodar e testar
```
npm test
python3 -m http.server 8080   # abra http://localhost:8080
```

## Publicar (grátis)
1. `git init -b main && git add . && git commit -m "feat: primeira versão"`
2. Crie o repositório no GitHub e faça `git push -u origin main`.
3. Settings → Pages → Source: **GitHub Actions**. O link sai em ~1 min.
4. No celular: abra o link → "Adicionar à tela inicial".

## Segurança e SSDLC
| Fase | O que está aplicado |
|---|---|
| Requisitos | Dados só no aparelho (privacidade por padrão, LGPD), sem login, sem backend |
| Design / ameaças | Sem servidor = superfície mínima. Riscos: XSS, dados corrompidos no storage, supply chain |
| Código seguro | Sem `innerHTML`/`eval`; entradas validadas e limitadas (`calc.js`); dados do storage re-validados ao ler |
| Defesa em profundidade | CSP restritiva (`script-src 'self'`), referrer off, zero dependências de runtime |
| Teste | `npm test` no CI a cada push; CodeQL (SAST) semanal e em PRs |
| Supply chain | Zero dependências npm; Dependabot para as Actions; permissões mínimas nos workflows |
| Release | Deploy só após testes passarem, via GitHub Pages |
| Resposta | `SECURITY.md` com canal privado de reporte |

Ativar no GitHub (Settings): Secret scanning + Push protection, Dependabot alerts, proteção da branch `main` (PR + CI obrigatório), commits assinados.
