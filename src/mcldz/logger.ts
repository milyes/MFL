import type { BusinessCategory } from './config';
import { sanitize, validatePhone } from './security';

export type PaymentMethod =
  | 'CIB'
  | 'Edahabia'
  | 'SMS Crédit'
  | 'Carte Abonnement'
  | 'Lead Web';

export interface LeadRecord {
  id: string;
  createdAt: string;
  fullName: string;
  phone: string;
  operator?: string;
  wilaya: string;
  category: BusinessCategory;
  projectTitle: string;
  amountDzd: number;
  paymentMethod: PaymentMethod;
  status: 'Validé' | 'En attente';
}

export interface LogEntry {
  id: string;
  timestamp: string;
  module: 'forge' | 'analyzer' | 'security' | 'generator' | 'cib' | 'logo' | 'logger';
  level: 'INFO' | 'OK' | 'WARN' | 'ERROR';
  message: string;
}

export function createLead(input: {
  fullName: string;
  phone: string;
  wilaya: string;
  category: BusinessCategory;
  projectTitle: string;
  amountDzd: number;
  paymentMethod: PaymentMethod;
  status?: 'Validé' | 'En attente';
  createdAt?: string;
}): LeadRecord {
  const phoneResult = validatePhone(input.phone);
  return {
    id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: input.createdAt ?? new Date().toISOString(),
    fullName: sanitize(input.fullName || 'Client DZ', 80),
    phone: phoneResult.valid ? phoneResult.normalized : sanitize(input.phone, 24),
    operator: phoneResult.operator,
    wilaya: sanitize(input.wilaya || 'Alger', 48),
    category: input.category,
    projectTitle: sanitize(input.projectTitle || 'Projet MCLDZ', 100),
    amountDzd: Math.max(0, Math.round(Number(input.amountDzd) || 0)),
    paymentMethod: input.paymentMethod,
    status: input.status ?? 'Validé',
  };
}

export function createLogEntry(
  module: LogEntry['module'],
  level: LogEntry['level'],
  message: string,
): LogEntry {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    module,
    level,
    message: sanitize(message, 400),
  };
}

export function formatLogsJson(leads: LeadRecord[], logs: LogEntry[]): string {
  return JSON.stringify(
    {
      schema: 'mcldz.export.v2',
      exportedAt: new Date().toISOString(),
      counts: {
        leads: leads.length,
        logs: logs.length,
      },
      leads,
      logs,
    },
    null,
    2,
  );
}

export function leadsToCsv(leads: LeadRecord[]): string {
  const headers = [
    'id',
    'createdAt',
    'fullName',
    'phone',
    'operator',
    'wilaya',
    'category',
    'projectTitle',
    'amountDzd',
    'paymentMethod',
    'status',
  ];
  const escapeCsv = (val: unknown) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };
  const rows = leads.map((lead) =>
    [
      lead.id,
      lead.createdAt,
      lead.fullName,
      lead.phone,
      lead.operator ?? '',
      lead.wilaya,
      lead.category,
      lead.projectTitle,
      lead.amountDzd,
      lead.paymentMethod,
      lead.status,
    ]
      .map(escapeCsv)
      .join(','),
  );
  return [headers.join(','), ...rows].join('\n');
}
