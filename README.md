# Jamvault

**Site no GitHub Pages:** [Abrir Jamvault](https://leoportogtr86.github.io/jamvault/)

Biblioteca de backing tracks para estudar guitarra, organizada por estilo, tonalidade e andamento.

O projeto usa um template full stack baseado no [vinext](https://github.com/cloudflare/vinext), com suporte opcional ao Cloudflare D1 e ao Drizzle.

## Pré-requisitos

- Node.js `>=22.13.0`

## Como rodar localmente

```bash
npm install
npm run dev
npm run build
```

Este template não usa `wrangler.jsonc`.

## Estrutura do projeto

- `app/`: código do site.
- `.openai/hosting.json`: declara as vinculações opcionais do Sites com D1 e R2.
- `vite.config.ts`: simula localmente as vinculações declaradas.
- `db/schema.ts`: arquivo de esquema, inicialmente vazio por padrão.
- `examples/d1/`: exemplo opcional de integração com D1.
- `drizzle.config.ts`: permite gerar migrações locais quando necessário.

## Cabeçalhos de autenticação do workspace

Sites em workspaces da OpenAI podem ler o e-mail do usuário atual no cabeçalho `oai-authenticated-user-email`.

Sites autenticados com **Entrar com ChatGPT (SIWC)** também podem receber o cabeçalho `oai-authenticated-user-full-name` quando o campo `name` do perfil SIWC está preenchido. O nome completo vem em UTF-8 com codificação percentual, indicada pelo cabeçalho `oai-authenticated-user-full-name-encoding: percent-encoded-utf-8`.

Trate o nome completo como opcional e use o e-mail se ele não estiver disponível:

```tsx
import { headers } from "next/headers";

export default async function Home() {
  const requestHeaders = await headers();
  const email = requestHeaders.get("oai-authenticated-user-email");
  const encodedFullName = requestHeaders.get("oai-authenticated-user-full-name");
  const fullName =
    encodedFullName &&
    requestHeaders.get("oai-authenticated-user-full-name-encoding") ===
      "percent-encoded-utf-8"
      ? decodeURIComponent(encodedFullName)
      : null;

  const displayName = fullName ?? email;
  // ...
}
```

## Login opcional com ChatGPT, gerenciado pelo Dispatch

Importe as funções auxiliares de `app/chatgpt-auth.ts` quando o site precisar oferecer ou exigir login com ChatGPT:

- Use `getChatGPTUser()` quando a interface puder exibir informações da conta sem exigir login.
- Use `requireChatGPTUser(returnTo)` em páginas renderizadas no servidor que devem redirecionar visitantes não autenticados para o login com ChatGPT.
- Use `chatGPTSignInPath(returnTo)` e `chatGPTSignOutPath(returnTo)` em links ou ações no navegador.
- Passe em `returnTo` um caminho relativo dentro da mesma origem para indicar o destino após entrar ou sair. A função valida e codifica esse caminho com segurança.
- Marque as páginas protegidas com `export const dynamic = "force-dynamic"`, pois elas dependem dos cabeçalhos de identidade recebidos em cada requisição.

O Dispatch gerencia as rotas `/signin-with-chatgpt`, `/signout-with-chatgpt` e `/callback`, os cookies do OAuth e a inclusão dos cabeçalhos de identidade. Não crie rotas do aplicativo para esses caminhos reservados. As rotas que não importam nem chamam a função auxiliar continuam acessíveis sem login.

O SIWC confirma a identidade do usuário, mas não comprova que ele pertence ao workspace. Para restringir o acesso no nível do workspace, use as políticas de acesso da plataforma Sites ou verifique no servidor se o usuário é membro ou consta na lista de permissões.

Use SIWC para páginas de conta, painéis individuais, registros salvos e ações de gravação vinculadas ao usuário atual do ChatGPT. Deixe o conteúdo público acessível sem login.

## Comandos úteis

- `npm run dev`: inicia o ambiente de desenvolvimento local.
- `npm run build`: verifica se o vinext gera o build.
- `npm test`: gera o build e verifica se o esqueleto de carregamento é renderizado.
- `npm run db:generate`: gera migrações do Drizzle após alterações no esquema.

## Saiba mais

- [Documentação do vinext](https://github.com/cloudflare/vinext)
- [Guia do Drizzle para D1](https://orm.drizzle.team/docs/get-started/d1-new)
