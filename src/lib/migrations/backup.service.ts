import { getDatabase, getSqlite } from '../database/sqlite';
import { RepositoryError } from '../repositories/base.repository';

// Interface para backup
export interface DatabaseBackup {
  timestamp: string;
  version: string;
  data: {
    stores: any[];
    categories: any[];
    suppliers: any[];
    customers: any[];
    products: any[];
    sales: any[];
    saleItems: any[];
    inventoryMovements: any[];
    cashFlow: any[];
  };
  metadata: {
    totalRecords: number;
    fileSize: number;
    checksum: string;
  };
}

// Serviço de backup e restauração
export class BackupService {
  
  // Criar backup completo do banco de dados
  static async createFullBackup(): Promise<string> {
    try {
      const db = getDatabase();
      const sqlite = getSqlite();
      
      // Exportar todas as tabelas
      const backupData: DatabaseBackup['data'] = {
        stores: await this.exportTable('stores'),
        categories: await this.exportTable('categories'),
        suppliers: await this.exportTable('suppliers'),
        customers: await this.exportTable('customers'),
        products: await this.exportTable('products'),
        sales: await this.exportTable('sales'),
        saleItems: await this.exportTable('sale_items'),
        inventoryMovements: await this.exportTable('inventory_movements'),
        cashFlow: await this.exportTable('cash_flow'),
      };

      const backup: DatabaseBackup = {
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        data: backupData,
        metadata: {
          totalRecords: this.countTotalRecords(backupData),
          fileSize: 0, // Will be calculated
          checksum: '', // Will be calculated
        }
      };

      const backupJson = JSON.stringify(backup, null, 2);
      backup.metadata.fileSize = backupJson.length;
      backup.metadata.checksum = this.calculateChecksum(backupJson);

      // Salvar no localStorage como fallback
      if (typeof window !== 'undefined') {
        localStorage.setItem('database_backup', backupJson);
        localStorage.setItem('last_backup_date', backup.timestamp);
      }

      return backupJson;
    } catch (error) {
      throw new RepositoryError('Failed to create backup', 'BACKUP_ERROR', error);
    }
  }

  // Restaurar backup a partir de JSON
  static async restoreFromBackup(backupJson: string): Promise<void> {
    try {
      const backup: DatabaseBackup = JSON.parse(backupJson);
      
      // Validar backup
      this.validateBackup(backup);
      
      const db = getDatabase();
      
      // Restaurar dados em ordem correta para evitar problemas de FK
      await this.restoreTable('stores', backup.data.stores);
      await this.restoreTable('categories', backup.data.categories);
      await this.restoreTable('suppliers', backup.data.suppliers);
      await this.restoreTable('customers', backup.data.customers);
      await this.restoreTable('products', backup.data.products);
      await this.restoreTable('sales', backup.data.sales);
      await this.restoreTable('sale_items', backup.data.saleItems);
      await this.restoreTable('inventory_movements', backup.data.inventoryMovements);
      await this.restoreTable('cash_flow', backup.data.cashFlow);

      console.log('Backup restaurado com sucesso');
    } catch (error) {
      throw new RepositoryError('Failed to restore backup', 'RESTORE_ERROR', error);
    }
  }

  // Listar backups disponíveis
  static listAvailableBackups(): Array<{ name: string; date: string; size: number }> {
    if (typeof window === 'undefined') {
      return [];
    }

    const backups = [];
    
    // Backup do localStorage
    const localStorageBackup = localStorage.getItem('database_backup');
    if (localStorageBackup) {
      const lastBackupDate = localStorage.getItem('last_backup_date');
      backups.push({
        name: 'Backup Local',
        date: lastBackupDate || new Date().toISOString(),
        size: localStorageBackup.length
      });
    }

    // Backup de migração
    const migrationBackup = localStorage.getItem('migration_backup');
    if (migrationBackup) {
      try {
        const parsed = JSON.parse(migrationBackup);
        backups.push({
          name: 'Backup Pré-Migração',
          date: parsed.timestamp,
          size: migrationBackup.length
        });
      } catch {
        // Ignore invalid migration backup
      }
    }

    return backups.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  // Baixar backup como arquivo
  static downloadBackup(): void {
    if (typeof window === 'undefined') return;

    const backupJson = localStorage.getItem('database_backup');
    if (!backupJson) {
      throw new Error('Nenhum backup encontrado');
    }

    const blob = new Blob([backupJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `loja2026-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Importar backup de arquivo
  static async importBackupFromFile(file: File): Promise<void> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const backupJson = e.target?.result as string;
          await this.restoreFromBackup(backupJson);
          resolve();
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => reject(new Error('Falha ao ler arquivo'));
      reader.readAsText(file);
    });
  }

  // Limpar backups antigos
  static cleanupOldBackups(keepDays: number = 30): void {
    if (typeof window === 'undefined') return;

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - keepDays);

    // Manter apenas backups recentes no localStorage
    Object.keys(localStorage).forEach(key => {
      if (key.includes('backup_') || key.includes('migration_backup')) {
        try {
          const data = JSON.parse(localStorage.getItem(key) || '{}');
          const backupDate = new Date(data.timestamp || data.date);
          
          if (backupDate < cutoffDate) {
            localStorage.removeItem(key);
          }
        } catch {
          // Remove invalid backups
          localStorage.removeItem(key);
        }
      }
    });
  }

  // Métodos privados
  private static async exportTable(tableName: string): Promise<any[]> {
    const sqlite = getSqlite();
    try {
      const stmt = sqlite.prepare(`SELECT * FROM ${tableName}`);
      return stmt.all() || [];
    } catch (error) {
      console.warn(`Failed to export table ${tableName}:`, error);
      return [];
    }
  }

  private static async restoreTable(tableName: string, data: any[]): Promise<void> {
    if (!data || data.length === 0) return;

    try {
      const sqlite = getSqlite();
      
      // Limpar tabela antes de restaurar
      sqlite.exec(`DELETE FROM ${tableName}`);
      
      // Inserir dados individualmente para evitar problemas de tipo
      const stmt = sqlite.prepare(`INSERT INTO ${tableName} VALUES (${Object.keys(data[0]).map(() => '?').join(', ')})`);
      
      for (const row of data) {
        stmt.run(...Object.values(row));
      }
    } catch (error) {
      console.warn(`Failed to restore table ${tableName}:`, error);
      throw error;
    }
  }

  private static countTotalRecords(data: DatabaseBackup['data']): number {
    return Object.values(data).reduce((total, records) => total + records.length, 0);
  }

  private static calculateChecksum(data: string): string {
    // Simple checksum calculation
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(16);
  }

  private static validateBackup(backup: DatabaseBackup): void {
    if (!backup.timestamp || !backup.version || !backup.data) {
      throw new Error('Backup inválido: formato incorreto');
    }

    if (!backup.data.stores || !backup.data.products || !backup.data.customers) {
      throw new Error('Backup inválido: dados essenciais ausentes');
    }

    // Validar checksum se existir
    if (backup.metadata.checksum) {
      const dataWithoutChecksum = {
        ...backup,
        metadata: { ...backup.metadata, checksum: '' }
      };
      const calculatedChecksum = this.calculateChecksum(JSON.stringify(dataWithoutChecksum));
      
      if (calculatedChecksum !== backup.metadata.checksum) {
        throw new Error('Backup inválido: checksum não corresponde');
      }
    }
  }
}

// Export singleton instance
export const backupService = BackupService;