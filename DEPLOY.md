# 🚀 Guia de Deploy - Hermes Planilha

Este documento contém todas as instruções para fazer deploy automático do seu projeto em diferentes plataformas.

## 📦 Arquivos de Deploy Criados

- `.github/workflows/deploy.yml` - GitHub Actions para Vercel
- `vercel.json` - Configuração do Vercel
- `netlify.toml` - Configuração do Netlify

## 🔧 Configuração de Variáveis de Ambiente

### Para GitHub Secrets
No seu repositório GitHub, vá em **Settings** → **Secrets and variables** → **Actions** e adicione:

```bash
# Banco de dados (obrigatório)
DATABASE_URL=postgresql://usuario:senha@host:porta/nome_do_banco

# URL do app (recomendado)
NEXT_PUBLIC_APP_URL=https://seu-app.vercel.app

# Para deploy no Vercel (se usar GitHub Actions)
VERCEL_TOKEN=seu_token_vercel
ORG_ID=seu_org_id_vercel
PROJECT_ID=seu_project_id_vercel
```

### Para Vercel (direto na plataforma)
```bash
DATABASE_URL=postgresql://usuario:senha@host:porta/nome_do_banco
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://seu-app.vercel.app
```

### Para Netlify
```bash
DATABASE_URL=postgresql://usuario:senha@host:porta/nome_do_banco
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://seu-app.netlify.app
```

## 🚀 Métodos de Deploy

### 1. Vercel (Recomendado)

#### Método A: GitHub Actions (Automático)
1. Configure as secrets no GitHub (listadas acima)
2. Faça push para branch `main` ou `master`
3. Deploy acontece automaticamente

#### Método B: Direto no Vercel
1. Conecte seu GitHub ao Vercel
2. Importe o repositório
3. Configure as variáveis de ambiente
4. Deploy automático a cada push

### 2. Netlify

#### Deploy Manual
```bash
# Instalar Netlify CLI
npm install -g netlify-cli

# Fazer login
netlify login

# Build e deploy
npm run build
netlify deploy --prod --dir=out
```

#### Deploy Automático
1. Conecte GitHub ao Netlify
2. Configure build command: `npm run build`
3. Configure publish directory: `out`
4. Adicione variáveis de ambiente

### 3. Railway

```bash
# Instalar Railway CLI
npm install -g @railway/cli

# Login e deploy
railway login
railway link
railway up
```

## 📋 Scripts de Build

Adicione estes scripts no `package.json` (use o packager tool):

```json
{
  "scripts": {
    "dev": "next dev -p 5000",
    "build": "next build",
    "start": "next start -p 5000",
    "export": "next export",
    "lint": "next lint"
  }
}
```

## 🔍 Checklist de Deploy

### Antes do Deploy
- [ ] Todas as variáveis de ambiente configuradas
- [ ] Código funcionando localmente
- [ ] Banco de dados acessível
- [ ] README.md atualizado

### Após o Deploy
- [ ] Site carregando corretamente
- [ ] Formulários funcionando
- [ ] Banco de dados conectado
- [ ] Autenticação funcionando
- [ ] Links das casas de apostas funcionando

## 🛠️ Troubleshooting

### Erro de Build
```bash
# Limpar cache e reinstalar
rm -rf .next node_modules
npm install
npm run build
```

### Erro de Database
- Verificar se DATABASE_URL está correta
- Confirmar se banco está acessível externamente
- Testar conexão localmente

### Erro de CORS
```javascript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/api/(.*)',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,DELETE' },
        ],
      },
    ]
  },
}
```

## 🌐 URLs de Deploy

Após configurar, seu app estará disponível em:

- **Vercel**: `https://hermes-planilha.vercel.app`
- **Netlify**: `https://hermes-planilha.netlify.app`
- **Railway**: `https://hermes-planilha.railway.app`

## 📞 Suporte

Se encontrar problemas:
1. Verifique os logs de build na plataforma
2. Confirme todas as variáveis de ambiente
3. Teste localmente primeiro
4. Consulte a documentação da plataforma