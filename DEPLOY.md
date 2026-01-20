# Setup do Sistema Loja2026

Script automatizado para implantar o sistema de gestão empresarial Loja2026 em uma VM Ubuntu 20.04.

## 🚀 Deploy Rápido

### 1. Preparação da VM

Certifique-se que sua VM Ubuntu 20.04 tem:
- Mínimo 2GB RAM (recomendado 4GB)
- 20GB espaço em disco
- IP fixo ou domínio configurado
- Portas 80 e 443 liberadas

**Versão do Node.js**: O script instala automaticamente o Node.js 20.x (LTS), que é a versão recomendada e compatível com todas as dependências do projeto.

### 2. Configuração do Domínio

Configure seu DNS para apontar `landpag.flowinzap.com.br` para o IP da sua VM.

### 3. Execução do Setup

```bash
# Conecte-se à VM
ssh usuario@seu-servidor

# Baixe apenas os scripts de deploy
wget https://raw.githubusercontent.com/LucasSaud/loja2026/main/setup.sh
# OU
wget https://raw.githubusercontent.com/LucasSaud/loja2026/main/deploy-fast.sh

# Dê permissão de execução
chmod +x setup.sh
# OU
chmod +x deploy-fast.sh

# Execute como root
sudo ./setup.sh
# OU
sudo ./deploy-fast.sh
```

Durante a execução, o script irá solicitar:
- **Usuário GitHub**: Seu nome de usuário no GitHub
- **Token de acesso**: Token de acesso pessoal do GitHub ([como criar](https://docs.github.com/pt/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens))

## 📋 O que o script faz

1. **Atualiza o sistema** - `apt update && apt upgrade`
2. **Instala dependências** - Node.js 18, Nginx, Certbot
3. **Configura firewall** - Libera portas SSH, HTTP, HTTPS
4. **Clona o repositório** - Copia arquivos para `/var/www/loja2026`
5. **Instala dependências Node.js** - `npm ci` e build
6. **Configura variáveis de ambiente** - Arquivo `.env`
7. **Configura PM2** - Gerenciamento de processo
8. **Configura Nginx** - Proxy reverso e SSL
9. **Obtém certificado SSL** - Let's Encrypt
10. **Configura monitoramento** - Health check automático

## ⚙️ Configuração Pós-Instalação

### Variáveis de Ambiente

Edite o arquivo `.env`:

```bash
sudo nano /var/www/loja2026/.env
```

Configure as seguintes variáveis:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=sua_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=seu_projeto.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=seu_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=seu_bucket.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=seu_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=sua_app_id

# Google AI Configuration  
GOOGLE_GENAI_API_KEY=sua_api_key_genai

# Server Configuration
NODE_ENV=production
PORT=3000
HOST=0.0.0.0
NEXT_PUBLIC_APP_URL=https://landpag.flowinzap.com.br
```

Após configurar, reinicie a aplicação:

```bash
pm2 restart loja2026-app
```

## 🛠 Comandos Úteis

### Gerenciamento da Aplicação

```bash
# Ver status
pm2 list

# Ver logs em tempo real
pm2 logs loja2026-app

# Reiniciar aplicação
pm2 restart loja2026-app

# Parar aplicação
pm2 stop loja2026-app

# Iniciar aplicação
pm2 start loja2026-app
```

### Monitoramento

```bash
# Ver logs do sistema
tail -f /var/log/nginx/loja2026_access.log

# Ver logs de erro
tail -f /var/log/nginx/loja2026_error.log

# Status do Nginx
systemctl status nginx

# Status do firewall
ufw status
```

### Manutenção

```bash
# Renovar certificado SSL (automático, mas pode ser manual)
certbot renew

# Atualizar aplicação
cd /var/www/loja2026
git pull origin main  # ou sua branch
npm ci --only=production
npm run build
pm2 restart loja2026-app
```

## 🔧 Troubleshooting

### Problemas Comuns

1. **Aplicação não responde**
   ```bash
   pm2 logs loja2026-app
   pm2 restart loja2026-app
   ```

2. **Erro 502 Bad Gateway**
   ```bash
   systemctl status nginx
   nginx -t
   systemctl restart nginx
   ```

3. **Certificado SSL expirado**
   ```bash
   certbot renew
   systemctl restart nginx
   ```

4. **Problemas de permissão**
   ```bash
   chown -R www-data:www-data /var/www/loja2026
   chmod -R 755 /var/www/loja2026
   ```

### Verificação do Sistema

```bash
# Verificar se todos os serviços estão rodando
systemctl status nginx
pm2 list

# Testar conectividade
curl -I https://landpag.flowinzap.com.br

# Verificar uso de recursos
htop
df -h
```

## 📊 Estrutura do Sistema

```
/var/www/loja2026/          # Diretório da aplicação
├── .env                   # Variáveis de ambiente
├── ecosystem.config.js    # Configuração PM2
├── package.json          # Dependências Node.js
├── next.config.ts        # Configuração Next.js
└── src/                  # Código fonte

/etc/nginx/sites-available/loja2026  # Configuração Nginx
/etc/letsencrypt/live/landpag.flowinzap.com.br/  # Certificados SSL
```

## 🔒 Segurança

O script já configura:
- Firewall UFW com portas restritas
- HTTPS obrigatório (redirecionamento automático)
- Headers de segurança no Nginx
- Monitoramento automático

### Credenciais do GitHub

⚠️ **Importante sobre segurança**:
- O token é usado apenas durante o clone e é removido da memória após o uso
- Recomenda-se criar um token com permissões mínimas (apenas leitura do repositório)
- Após o deploy, você pode revogar o token se desejar
- Nunca armazene tokens em scripts ou arquivos de configuração

Recomendações adicionais:
- Configurar backup automático
- Monitorar logs regularmente
- Manter sistema atualizado
- Usar usuários não-root para operações diárias

## 🆘 Suporte

Em caso de problemas:
1. Verifique os logs: `pm2 logs loja2026-app`
2. Teste a configuração: `nginx -t`
3. Verifique conectividade: `curl https://landpag.flowinzap.com.br`

Para dúvidas específicas sobre o sistema Loja2026, consulte a documentação principal.