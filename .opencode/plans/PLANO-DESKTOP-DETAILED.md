# 🚀 Loja2026 PDV Desktop - Plano Detalhado de Implementação

## 📋 Visão Geral da Estratégia Escolhida

### 🔗 Arquitetura Híbrida (Rust + Node Bridge)
- **Rust**: Apenas para system integration e desktop features nativas
- **Node.js**: Continuar responsável pelo database e business logic (já funciona 100%)
- **Bridge**: Tauri commands como ponta entre frontend e desktop features

### 🎯 Prioridade: System Integration
- Auto-start do Windows
- System tray com menu rápido
- Notifications nativas
- Window management (minimize to tray)
- Auto-updater

---

## 🏗️ Estrutura Técnica Implementada

```bash
src-tauri/
├── Cargo.toml                 # ✅ Config Rust com dependências mínimas
├── src/
│   ├── main.rs               # ✅ App entry point com system setup
│   ├── system.rs             # ✅ System integration commands
│   ├── window.rs             # ✅ Window management
│   └── updater.rs            # ✅ Auto-updater logic
└── tauri.conf.json           # ✅ Config existente (ajustes necessários)
```

---

## 📝 Lista Detalhada de Tarefas

### 🎯 FASE 1: Rust Backend Bridge (2-3 dias)

#### Tarefa 1.1: Criar Estrutura Rust Básica
```bash
# Criar Cargo.toml com dependências essenciais
[package]
name = "loja2026-pdv"
version = "1.0.0"
edition = "2021"

[dependencies]
tauri = { version = "2.0", features = ["shell-open", "notification-all"] }
serde = { version = "1.0", features = ["derive"] }
tokio = { version = "1", features = ["full"] }

# Sem SQLx! Vamos usar Node.js para database
```

#### Tarefa 1.2: Implementar System Commands
```rust
// src-tauri/src/system.rs
#[tauri::command]
pub async fn show_notification(title: String, body: String) -> Result<(), String> {
    // Notificação nativa do sistema
}

#[tauri::command]
pub async fn setup_autostart(enabled: bool) -> Result<(), String> {
    // Configurar auto-start do Windows/Mac
}

#[tauri::command]
pub async fn get_system_info() -> Result<SystemInfo, String> {
    // Informações do sistema (OS, version, etc.)
}
```

#### Tarefa 1.3: Implementar Window Management
```rust
// src-tauri/src/window.rs
#[tauri::command]
pub async fn minimize_to_tray(app_handle: tauri::AppHandle) -> Result<(), String> {
    // Minimizar para system tray
}

#[tauri::command]
pub async fn restore_from_tray(app_handle: tauri::AppHandle) -> Result<(), String> {
    // Restaurar da system tray
}

#[tauri::command]
pub async fn set_always_on_top(enabled: bool) -> Result<(), String> {
    // Manter janela sempre no topo
}
```

#### Tarefa 1.4: Implementar Auto-updater
```rust
// src-tauri/src/updater.rs
#[tauri::command]
pub async fn check_for_updates() -> Result<UpdateInfo, String> {
    // Verificar atualizações disponíveis
}

#[tauri::command]
pub async fn install_update() -> Result<(), String> {
    // Instalar atualização baixada
}
```

### 🎯 FASE 2: Frontend Integration (2 dias)

#### Tarefa 2.1: Criar Desktop Service Layer
```typescript
// src/lib/desktop/system.service.ts
import { invoke } from '@tauri-apps/api/tauri';

export const desktopSystem = {
  // Notifications
  async showNotification(title: string, body: string) {
    return await invoke('show_notification', { title, body });
  },
  
  // System tray
  async minimizeToTray() {
    return await invoke('minimize_to_tray');
  },
  
  async restoreFromTray() {
    return await invoke('restore_from_tray');
  },
  
  // Auto-start
  async setupAutostart(enabled: boolean) {
    return await invoke('setup_autostart', { enabled });
  },
  
  // Window management
  async setAlwaysOnTop(enabled: boolean) {
    return await invoke('set_always_on_top', { enabled });
  },
  
  // Updates
  async checkForUpdates() {
    return await invoke('check_for_updates');
  },
  
  async installUpdate() {
    return await invoke('install_update');
  }
};
```

#### Tarefa 2.2: Criar System Tray Component
```typescript
// src/components/desktop/SystemTray.tsx
import { useEffect } from 'react';
import { desktopSystem } from '@/lib/desktop/system.service';

export function SystemTray() {
  useEffect(() => {
    // Setup system tray menu
    setupSystemTray();
  }, []);
  
  const setupSystemTray = async () => {
    // Configurar menu do system tray
    await desktopSystem.setupTrayMenu([
      { label: 'Abrir PDV', action: 'restore' },
      { label: 'Novo Produto', action: 'new-product' },
      { label: 'Relatórios', action: 'reports' },
      { separator: true },
      { label: 'Sair', action: 'quit' }
    ]);
  };
  
  return null; // Componente invisível
}
```

#### Tarefa 2.3: Implementar Auto-updater UI
```typescript
// src/components/desktop/Updater.tsx
import { useState, useEffect } from 'react';
import { desktopSystem } from '@/lib/desktop/system.service';

export function Updater() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [updateInfo, setUpdateInfo] = useState(null);
  
  useEffect(() => {
    checkUpdates();
    // Verificar a cada 24 horas
    const interval = setInterval(checkUpdates, 24 * 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);
  
  const checkUpdates = async () => {
    try {
      const info = await desktopSystem.checkForUpdates();
      if (info.available) {
        setUpdateAvailable(true);
        setUpdateInfo(info);
      }
    } catch (error) {
      console.error('Failed to check updates:', error);
    }
  };
  
  const installUpdate = async () => {
    try {
      await desktopSystem.installUpdate();
    } catch (error) {
      console.error('Failed to install update:', error);
    }
  };
  
  if (!updateAvailable) return null;
  
  return (
    <div className="fixed top-4 right-4 bg-blue-500 text-white p-4 rounded-lg shadow-lg">
      <h3 className="font-bold">Atualização Disponível!</h3>
      <p className="text-sm">{updateInfo?.description}</p>
      <button 
        onClick={installUpdate}
        className="mt-2 bg-white text-blue-500 px-3 py-1 rounded text-sm"
      >
        Instalar Agora
      </button>
    </div>
  );
}
```

### 🎯 FASE 3: System Integration Features (2-3 dias)

#### Tarefa 3.1: System Tray Menu Completo
```rust
// src-tauri/src/system.rs (extensão)
pub fn create_tray_menu(app: &tauri::AppHandle) -> Result<(), tauri::Error> {
    let tray_menu = tauri::menu::MenuBuilder::new(app)
        .item(&tauri::menu::MenuItemBuilder::new("Abrir PDV")
            .id("open")
            .build(app)?)
        .item(&tauri::menu::MenuItemBuilder::new("Nova Venda")
            .id("new-sale")
            .build(app)?)
        .separator()
        .item(&tauri::menu::MenuItemBuilder::new("Sair")
            .id("quit")
            .build(app)?)
        .build()?;
    
    let _tray = tauri::tray::TrayIconBuilder::new()
        .menu(&tray_menu)
        .icon(app.default_window_icon().unwrap().clone())
        .menu_on_left_click(false)
        .build(app)?;
    
    Ok(())
}
```

#### Tarefa 3.2: Auto-start Configuration
```rust
// src-tauri/src/system.rs (auto-start)
#[tauri::command]
pub async fn setup_autostart(enabled: bool) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        use winreg::enums::*;
        use winreg::RegKey;
        
        let path = std::env::current_exe()
            .map_err(|e| e.to_string())?
            .to_string_lossy()
            .to_string();
        
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let path_str = r"SOFTWARE\Microsoft\Windows\CurrentVersion\Run";
        let key = hkcu.open_subkey_with_flags(path_str, KEY_ALL_ACCESS)
            .map_err(|e| e.to_string())?;
        
        if enabled {
            key.set_value("Loja2026PDV", &path)
                .map_err(|e| e.to_string())?;
        } else {
            key.delete_value("Loja2026PDV")
                .map_err(|e| e.to_string())?;
        }
    }
    
    #[cfg(target_os = "macos")]
    {
        // Implementar auto-start para macOS usando launchd
    }
    
    Ok(())
}
```

#### Tarefa 3.3: Window State Management
```typescript
// src/lib/desktop/window.service.ts
import { invoke } from '@tauri-apps/api/tauri';
import { listen } from '@tauri-apps/api/event';

export const windowService = {
  async minimizeToTray() {
    await invoke('minimize_to_tray');
  },
  
  async restoreFromTray() {
    await invoke('restore_from_tray');
  },
  
  async setAlwaysOnTop(enabled: boolean) {
    await invoke('set_always_on_top', { enabled });
  },
  
  // Listen for window events
  onWindowMinimized(callback: () => void) {
    return listen('window-minimized', callback);
  },
  
  onWindowRestored(callback: () => void) {
    return listen('window-restored', callback);
  },
  
  // Save/restore window state
  async saveWindowState() {
    await invoke('save_window_state');
  },
  
  async restoreWindowState() {
    await invoke('restore_window_state');
  }
};
```

### 🎯 FASE 4: Integration & Testing (2 dias)

#### Tarefa 4.1: Integrar com App Principal
```typescript
// src/app/layout.tsx
import { SystemTray } from '@/components/desktop/SystemTray';
import { Updater } from '@/components/desktop/Updater';
import { desktopSystem } from '@/lib/desktop/system.service';

export default function RootLayout({ children }) {
  useEffect(() => {
    // Setup inicial do desktop
    const setupDesktop = async () => {
      try {
        // Configurar auto-start se não estiver configurado
        await desktopSystem.setupAutostart(true);
        
        // Restaurar estado da janela
        await desktopSystem.restoreWindowState();
      } catch (error) {
        console.error('Desktop setup failed:', error);
      }
    };
    
    setupDesktop();
  }, []);
  
  return (
    <html>
      <body>
        {children}
        <SystemTray />
        <Updater />
      </body>
    </html>
  );
}
```

#### Tarefa 4.2: Build Configuration
```json
// src-tauri/tauri.conf.json (atualizado)
{
  "bundle": {
    "active": true,
    "category": "Business",
    "copyright": "© 2026 Loja2026",
    "shortDescription": "PDV System for Retail",
    "identifier": "com.loja2026.pdv",
    "icon": ["icons/32x32.png", "icons/128x128.png", "icons/icon.icns"],
    "targets": ["msi", "nsis", "dmg", "deb", "app"],
    "windows": {
      "certificateThumbprint": null,
      "digestAlgorithm": "sha256",
      "wix": {
        "bannerPath": "build/banner.bmp",
        "dialogImagePath": "build/dialog.bmp"
      }
    }
  },
  "systemTray": {
    "iconPath": "icons/tray-icon.png",
    "iconAsTemplate": true,
    "menuOnLeftClick": false
  },
  "updater": {
    "active": true,
    "endpoints": ["https://releases.loja2026.com/{target}/latest.json"],
    "dialog": true,
    "pubkey": "your-public-key-here"
  }
}
```

---

## ⏱️ Timeline de Implementação

### Semana 1: Fundação Desktop
- **Dia 1-2**: Estrutura Rust básica + system commands
- **Dia 3**: Window management + system tray básico  
- **Dia 4**: Frontend service layer + integração inicial
- **Dia 5**: Auto-updater básico

### Semana 2: Features Completas
- **Dia 6-7**: System tray menu completo + auto-start
- **Dia 8**: Window state management + notificações
- **Dia 9-10**: Build configuration + testing

### Semana 3: Polimento & Deploy
- **Dia 11-12**: Testing em múltiplos sistemas
- **Dia 13**: Code signing + security setup
- **Dia 14**: Package generation + deployment
- **Dia 15**: Documentação + release

---

## ✅ Critérios de Sucesso

### MVP Desktop (Semana 1)
- [ ] ✅ App roda como executável nativo
- [ ] ✅ System tray com menu básico funciona
- [ ] ✅ Auto-start configurável
- [ ] ✅ Janela minimiza/restaura da tray

### Feature Complete (Semana 2)  
- [ ] ✅ Notificações nativas funcionam
- [ ] ✅ Auto-updater verifica/atualiza
- [ ] ✅ Window state persiste entre sessões
- [ ] ✅ Build para Windows/Mac/Linux

### Production Ready (Semana 3)
- [ ] ✅ Instaladores profissionais (MSI, DMG, DEB)
- [ ] ✅ Code signing implementado
- [ ] ✅ Performance otimizada
- [ ] ✅ Documentação completa

---

## 🎯 Comandos de Desenvolvimento

```bash
# Criar estrutura inicial
mkdir -p src-tauri/src
cd src-tauri

# Iniciar projeto Rust (se ainda não existe)
cargo init --name loja2026-pdv

# Adicionar dependências
cargo add tauri --features "shell-open notification-all"
cargo add serde tokio

# Development
npm run tauri dev          # Frontend + Rust juntos
cargo run                  # Apenas Rust backend
npm run build:tauri        # Build production
npm run dist              # Gerar instaladores
```

---

## 📋 Status Atual do Projeto

### ✅ Já Implementado (80% do projeto)
- **Frontend completo**: Next.js + React + shadcn/ui
- **Database completo**: SQLite + Drizzle ORM + Repository Pattern
- **Business Logic**: Todos os repositórios e validações
- **UI Components**: Sistema PDV funcional
- **Project Config**: Scripts Tauri básicos

### ❌ A Implementar (20% restante)
- **Rust Backend**: Commands Tauri para system integration
- **Desktop Features**: System tray, auto-start, notifications
- **Build System**: Configuração production para desktop
- **Distribution**: Instaladores e auto-updater

---

## 🚀 Próximos Passos

1. **Criar Cargo.toml** e estrutura Rust básica
2. **Implementar system commands** (notifications, auto-start, window management)
3. **Criar frontend services** para integrar com Rust
4. **Testar desktop features** e validar funcionamento
5. **Configurar build production** e gerar instaladores

---

*Última atualização: 21/01/2026*
*Status: ✅ Plano detalhado criado, pronto para implementação*
*Estratégia: Rust + Node Bridge com foco em System Integration*