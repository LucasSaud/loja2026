'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Activity,
  CheckCircle,
  XCircle,
  AlertTriangle,
  TrendingUp,
  Download,
  Filter,
  RefreshCw,
  Clock
} from 'lucide-react';
import { nfeAudit, type NFeAuditLog, type NFeAuditSummary } from '@/lib/nfe/audit';

interface NFeAuditDashboardProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export function NFeAuditDashboard({ isOpen, onOpenChange }: NFeAuditDashboardProps) {
  const [summary, setSummary] = useState<NFeAuditSummary | null>(null);
  const [logs, setLogs] = useState<NFeAuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dateRange, setDateRange] = useState('7d');
  const [operationFilter, setOperationFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    if (isOpen) {
      carregarDados();
    }
  }, [isOpen, dateRange, operationFilter, statusFilter]);

  const carregarDados = async () => {
    setIsLoading(true);
    try {
      // Calcular datas de filtro
      const endDate = new Date();
      const startDate = new Date();
      
      switch (dateRange) {
        case '1d':
          startDate.setDate(startDate.getDate() - 1);
          break;
        case '7d':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(startDate.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(startDate.getDate() - 90);
          break;
      }

      // Carregar resumo
      const summaryData = await nfeAudit.getAuditSummary(startDate, endDate);
      setSummary(summaryData);

      // Carregar logs com filtros
      const logFilters: any = {
        startDate,
        endDate
      };

      if (operationFilter !== 'all') {
        logFilters.operation = operationFilter;
      }
      if (statusFilter !== 'all') {
        logFilters.status = statusFilter;
      }

      const logsData = await nfeAudit.getAuditLogs(logFilters);
      setLogs(logsData);

    } catch (error) {
      console.error('Erro ao carregar dados de auditoria:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatarData = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-500';
      case 'error': return 'bg-red-500';
      case 'warning': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getOperationLabel = (operation: string) => {
    const labels: Record<string, string> = {
      emission_started: 'Início Emissão',
      emission_success: 'Emissão Sucesso',
      emission_failed: 'Emissão Falha',
      emission_retry: 'Tentativa Retry',
      config_updated: 'Config Atualizada',
      config_tested: 'Config Testada',
      nfe_consulted: 'NF-e Consultada',
      nfe_cancelled: 'NF-e Cancelada',
      nfe_inutilized: 'Numeração Inutilizada',
      certificate_imported: 'Certificado Importado',
      user_authenticated: 'Usuário Autenticado'
    };
    return labels[operation] || operation;
  };

  const exportarLogs = async (format: 'csv' | 'json') => {
    try {
      const startDate = new Date();
      const endDate = new Date();
      
      switch (dateRange) {
        case '1d':
          startDate.setDate(startDate.getDate() - 1);
          break;
        case '7d':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(startDate.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(startDate.getDate() - 90);
          break;
      }

      const logFilters: any = { startDate, endDate };
      if (operationFilter !== 'all') logFilters.operation = operationFilter;
      if (statusFilter !== 'all') logFilters.status = statusFilter;

      const exportData = await nfeAudit.exportLogs(format, logFilters);
      
      const blob = new Blob([exportData], { 
        type: format === 'csv' ? 'text/csv' : 'application/json' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nfe_audit_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Erro ao exportar logs:', error);
    }
  };

  // Preparar dados para gráficos
  const errorData = summary ? Object.entries(summary.errorDistribution).map(([name, value]) => ({
    name,
    value
  })) : [];

  const statusData = summary ? [
    { name: 'Sucesso', value: summary.successfulEmissions, color: '#00C49F' },
    { name: 'Falha', value: summary.failedEmissions, color: '#FF8042' }
  ] : [];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-[90vw] max-w-7xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <BarChart className="h-6 w-6" />
                Dashboard de Auditoria NF-e
              </h2>
              <p className="text-gray-600 mt-1">
                Monitore operações e estatísticas do sistema NF-e
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => exportarLogs('csv')}>
                <Download className="h-4 w-4 mr-2" />
                Exportar CSV
              </Button>
              <Button variant="outline" onClick={() => exportarLogs('json')}>
                <Download className="h-4 w-4 mr-2" />
                Exportar JSON
              </Button>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Fechar
              </Button>
            </div>
          </div>
        </div>

        {/* Filtros */}
        <div className="p-6 border-b">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label>Período</Label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1d">Últimas 24 horas</SelectItem>
                  <SelectItem value="7d">Últimos 7 dias</SelectItem>
                  <SelectItem value="30d">Últimos 30 dias</SelectItem>
                  <SelectItem value="90d">Últimos 90 dias</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Operação</Label>
              <Select value={operationFilter} onValueChange={setOperationFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="emission_started">Início Emissão</SelectItem>
                  <SelectItem value="emission_success">Emissão Sucesso</SelectItem>
                  <SelectItem value="emission_failed">Emissão Falha</SelectItem>
                  <SelectItem value="config_updated">Config Atualizada</SelectItem>
                  <SelectItem value="nfe_consulted">NF-e Consultada</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="success">Sucesso</SelectItem>
                  <SelectItem value="error">Erro</SelectItem>
                  <SelectItem value="warning">Aviso</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button onClick={carregarDados} disabled={isLoading} className="w-full">
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Atualizar
              </Button>
            </div>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="flex-1 overflow-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="space-y-6">
              {/* KPIs */}
              {summary && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Total Operações</p>
                          <p className="text-2xl font-bold">{summary.totalOperations}</p>
                        </div>
                        <Activity className="h-8 w-8 text-blue-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Taxa Sucesso</p>
                          <p className="text-2xl font-bold text-green-600">
                            {summary.successRate.toFixed(1)}%
                          </p>
                        </div>
                        <TrendingUp className="h-8 w-8 text-green-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Tempo Médio</p>
                          <p className="text-2xl font-bold">
                            {(summary.averageEmissionTime / 1000).toFixed(1)}s
                          </p>
                        </div>
                        <Clock className="h-8 w-8 text-purple-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Última Emissão</p>
                          <p className="text-sm font-medium">
                            {summary.lastEmission ? formatarData(summary.lastEmission) : 'Nenhuma'}
                          </p>
                        </div>
                        <CheckCircle className="h-8 w-8 text-orange-500" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Gráficos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {statusData.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Status das Emissões</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                          <Pie
                            data={statusData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {statusData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                )}

                {errorData.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Distribuição de Erros</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={errorData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="value" fill="#FF8042" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Logs Recentes */}
              <Card>
                <CardHeader>
                  <CardTitle>Logs Recentes</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64">
                    <div className="space-y-3">
                      {logs.slice(0, 50).map((log, index) => (
                        <div
                          key={`${log.id}-${index}`}
                          className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                        >
                          <div className="flex items-center gap-3">
                            {getStatusIcon(log.status)}
                            <div>
                              <p className="font-medium text-sm">
                                {getOperationLabel(log.operation)}
                              </p>
                              <p className="text-xs text-gray-600">
                                {formatarData(log.timestamp)}
                                {log.userEmail && ` • ${log.userEmail}`}
                              </p>
                              {log.nfeKey && (
                                <p className="text-xs text-blue-600 font-mono">
                                  NF-e: {log.nfeKey.slice(-20)}
                                </p>
                              )}
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <Badge variant={log.status === 'success' ? 'default' : 'destructive'}>
                              {log.status}
                            </Badge>
                            {log.duration && (
                              <p className="text-xs text-gray-500 mt-1">
                                {log.duration}ms
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                      
                      {logs.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          Nenhum log encontrado no período selecionado
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}