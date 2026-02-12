# Configuração MCP (Model Context Protocol)

Este documento descreve como configurar o Protocolo de Contexto de Modelo (MCP) para este projeto, com foco na integração com o n8n.

## O que é MCP?

O MCP é um padrão aberto que permite aos assistentes de IA se conectarem a sistemas externos e fontes de dados. Neste projeto, usaremos o MCP para permitir que o assistente interaja com fluxos de trabalho do n8n.

## Configuração do n8n

Para conectar este projeto ao n8n via MCP, você precisará de um servidor MCP em execução que possa se comunicar com sua instância do n8n.

### Pré-requisitos

1.  Uma instância do n8n em execução (local ou nuvem).
2.  Um servidor MCP compatível (ex: um servidor simples em Node.js ou Python que atue como ponte).
3.  As credenciais de API do n8n (se necessário).

### Arquivo de Configuração

Utilize o arquivo `mcp_config.json` para definir seus servidores MCP. Um exemplo foi fornecido em `mcp_config.json.example`.

Para começar:

1.  Copie `mcp_config.json.example` para `mcp_config.json`.
2.  Edite `mcp_config.json` e adicione a URL do seu servidor MCP e quaisquer chaves de API necessárias.

**Exemplo de estrutura do `mcp_config.json`:**

```json
{
  "mcpServers": {
    "n8n-bridge": {
      "command": "node",
      "args": ["./path/to/mcp-server.js"],
      "env": {
        "N8N_HOST": "https://seu-n8n.com",
        "N8N_API_KEY": "sua-chave-api"
      }
    }
  }
}
```

> **NOTA:** Nunca commite o arquivo `mcp_config.json` com suas chaves reais no controle de versão se o repositório for público.

## Recursos Suportados

Atualmente, a integração visa suportar:
- Disparo de webhooks do n8n.
- Consulta de dados processados pelo n8n.
