import React, { useMemo, useState } from 'react';
import { Download, MessageSquare, Plus, Search, Trash2 } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MCLDZ_CONFIG, type BusinessCategory } from '../mcldz/config';
import {
  formatLogsJson,
  leadsToCsv,
  type LeadRecord,
  type LogEntry,
  type PaymentMethod,
} from '../mcldz/logger';
import { WILAYAS_58 } from '../mcldz/wilayas';

interface LeadsLoggerViewProps {
  leads: LeadRecord[];
  logs: LogEntry[];
  isLoading: boolean;
  smsBalance: number;
  onOpenSmsCredits: () => void;
  onQuickNotifyLead: (lead: LeadRecord) => void;
  onAddLead: (payload: {
    fullName: string;
    phone: string;
    wilaya: string;
    category: BusinessCategory;
    projectTitle: string;
    amountDzd: number;
    paymentMethod: PaymentMethod;
  }) => Promise<void>;
  onDeleteLead: (id: string) => Promise<void>;
}

type PeriodDays = 7 | 14 | 30;
type ChartMetric = 'amount' | 'count';

interface DailyBucket {
  dateKey: string;
  label: string;
  cibCount: number;
  edahabiaCount: number;
  smsCount: number;
  rechargeCount: number;
  leadWebCount: number;
  cibAmount: number;
  edahabiaAmount: number;
  smsAmount: number;
  rechargeAmount: number;
  leadWebAmount: number;
}

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
}

interface PaymentMethodSlice {
  channel: PaymentMethod;
  amount: number;
  count: number;
  color: string;
  percentAmount: number;
  percentCount: number;
}

interface WilayaDistributionItem {
  wilaya: string;
  count: number;
  amount: number;
  percentCount: number;
  percentAmount: number;
}

const CHANNEL_COLORS: Record<PaymentMethod, string> = {
  CIB: '#E95420',
  Edahabia: '#16A34A',
  'SMS Crédit': '#7C3AED',
  'Carte Abonnement': '#D97706',
  'Lead Web': '#2563EB',
};

function TrendTooltip({
  active,
  payload,
  label,
  metric,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  label?: string;
  metric: ChartMetric;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs shadow-lg">
      <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
        {label}
      </div>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div
            key={entry.name}
            className="flex items-center justify-between gap-4 font-mono tabular-nums"
          >
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {metric === 'amount'
                ? `${Number(entry.value ?? 0).toLocaleString('fr-FR')} DZD`
                : `${Number(entry.value ?? 0)}`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PieMethodTooltip({
  active,
  payload,
  metric,
}: {
  active?: boolean;
  payload?: Array<{ payload?: PaymentMethodSlice }>;
  metric: ChartMetric;
}) {
  const slice = payload?.[0]?.payload;
  if (!active || !slice) return null;
  const pct = metric === 'amount' ? slice.percentAmount : slice.percentCount;

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs shadow-lg">
      <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100 mb-1">
        <span
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: slice.color }}
        />
        <span>{slice.channel}</span>
        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
          ({pct.toFixed(1)}%)
        </span>
      </div>
      <div className="space-y-0.5 font-mono tabular-nums text-slate-600 dark:text-slate-300">
        <div>{slice.count} transaction(s)</div>
        <div className="font-semibold text-slate-900 dark:text-slate-100">
          {slice.amount.toLocaleString('fr-FR')} DZD
        </div>
      </div>
    </div>
  );
}

function WilayaBarTooltip({
  active,
  payload,
  metric,
}: {
  active?: boolean;
  payload?: Array<{ payload?: WilayaDistributionItem }>;
  metric: ChartMetric;
}) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;
  const pct = metric === 'amount' ? item.percentAmount : item.percentCount;

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs shadow-lg">
      <div className="flex items-center justify-between gap-4 font-semibold text-slate-900 dark:text-slate-100 mb-1">
        <span>{item.wilaya}</span>
        <span className="font-mono tabular-nums text-[#E95420]">{pct.toFixed(1)}%</span>
      </div>
      <div className="space-y-0.5 font-mono tabular-nums text-slate-600 dark:text-slate-300">
        <div>{item.count} lead(s)</div>
        <div className="font-semibold text-slate-900 dark:text-slate-100">
          {item.amount.toLocaleString('fr-FR')} DZD
        </div>
      </div>
    </div>
  );
}

export function LeadsLoggerView({
  leads,
  logs,
  isLoading,
  smsBalance,
  onOpenSmsCredits,
  onQuickNotifyLead,
  onAddLead,
  onDeleteLead,
}: LeadsLoggerViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Toutes' | BusinessCategory>('Toutes');
  const [wilayaFilter, setWilayaFilter] = useState<string>('Toutes');
  const [periodDays, setPeriodDays] = useState<PeriodDays>(14);
  const [chartMetric, setChartMetric] = useState<ChartMetric>('amount');
  const [showForm, setShowForm] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [wilaya, setWilaya] = useState('Alger');
  const [projectTitle, setProjectTitle] = useState('');
  const [category, setCategory] = useState<BusinessCategory>('E-Commerce');
  const [amountDzd, setAmountDzd] = useState(4500);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Lead Web');
  const [formError, setFormError] = useState<string | null>(null);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((lead) => {
      if (categoryFilter !== 'Toutes' && lead.category !== categoryFilter) {
        return false;
      }
      if (
        wilayaFilter !== 'Toutes' &&
        (lead.wilaya || '').trim().toLowerCase() !== wilayaFilter.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      return (
        lead.fullName.toLowerCase().includes(q) ||
        lead.projectTitle.toLowerCase().includes(q) ||
        lead.wilaya.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q)
      );
    });
  }, [leads, search, categoryFilter, wilayaFilter]);

  const totalVolumeDzd = useMemo(
    () => filteredLeads.reduce((acc, item) => acc + item.amountDzd, 0),
    [filteredLeads],
  );

  const { dailySeries, channelSummary, periodTotals } = useMemo(() => {
    const now = new Date();
    const bucketsMap = new Map<string, DailyBucket>();
    const orderedKeys: string[] = [];

    for (let i = periodDays - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
      });
      orderedKeys.push(key);
      bucketsMap.set(key, {
        dateKey: key,
        label,
        cibCount: 0,
        edahabiaCount: 0,
        smsCount: 0,
        rechargeCount: 0,
        leadWebCount: 0,
        cibAmount: 0,
        edahabiaAmount: 0,
        smsAmount: 0,
        rechargeAmount: 0,
        leadWebAmount: 0,
      });
    }

    let cibTotalDzd = 0;
    let edahabiaTotalDzd = 0;
    let smsTotalDzd = 0;
    let rechargeTotalDzd = 0;
    let leadWebTotalDzd = 0;
    let cibTotalCount = 0;
    let edahabiaTotalCount = 0;
    let smsTotalCount = 0;
    let rechargeTotalCount = 0;
    let leadWebTotalCount = 0;

    for (const lead of filteredLeads) {
      const key = lead.createdAt.slice(0, 10);
      const bucket = bucketsMap.get(key);
      if (!bucket) continue;

      if (lead.paymentMethod === 'CIB') {
        bucket.cibCount += 1;
        bucket.cibAmount += lead.amountDzd;
        cibTotalCount += 1;
        cibTotalDzd += lead.amountDzd;
      } else if (lead.paymentMethod === 'Edahabia') {
        bucket.edahabiaCount += 1;
        bucket.edahabiaAmount += lead.amountDzd;
        edahabiaTotalCount += 1;
        edahabiaTotalDzd += lead.amountDzd;
      } else if (lead.paymentMethod === 'SMS Crédit') {
        bucket.smsCount += 1;
        bucket.smsAmount += lead.amountDzd;
        smsTotalCount += 1;
        smsTotalDzd += lead.amountDzd;
      } else if (lead.paymentMethod === 'Carte Abonnement') {
        bucket.rechargeCount += 1;
        bucket.rechargeAmount += lead.amountDzd;
        rechargeTotalCount += 1;
        rechargeTotalDzd += lead.amountDzd;
      } else {
        bucket.leadWebCount += 1;
        bucket.leadWebAmount += lead.amountDzd;
        leadWebTotalCount += 1;
        leadWebTotalDzd += lead.amountDzd;
      }
    }

    return {
      dailySeries: orderedKeys.map((k) => bucketsMap.get(k)!),
      channelSummary: [
        { channel: 'CIB', amount: cibTotalDzd, count: cibTotalCount },
        { channel: 'Edahabia', amount: edahabiaTotalDzd, count: edahabiaTotalCount },
        { channel: 'SMS Crédit', amount: smsTotalDzd, count: smsTotalCount },
        { channel: 'Recharge', amount: rechargeTotalDzd, count: rechargeTotalCount },
        { channel: 'Lead Web', amount: leadWebTotalDzd, count: leadWebTotalCount },
      ],
      periodTotals: {
        totalCount:
          cibTotalCount +
          edahabiaTotalCount +
          smsTotalCount +
          rechargeTotalCount +
          leadWebTotalCount,
        totalDzd:
          cibTotalDzd +
          edahabiaTotalDzd +
          smsTotalDzd +
          rechargeTotalDzd +
          leadWebTotalDzd,
        cibEdahabiaDzd:
          cibTotalDzd + edahabiaTotalDzd + smsTotalDzd + rechargeTotalDzd,
        cibEdahabiaCount:
          cibTotalCount + edahabiaTotalCount + smsTotalCount + rechargeTotalCount,
      },
    };
  }, [filteredLeads, periodDays]);

  const paymentMethodDistribution = useMemo<PaymentMethodSlice[]>(() => {
    const totals: Record<PaymentMethod, { amount: number; count: number }> = {
      CIB: { amount: 0, count: 0 },
      Edahabia: { amount: 0, count: 0 },
      'SMS Crédit': { amount: 0, count: 0 },
      'Carte Abonnement': { amount: 0, count: 0 },
      'Lead Web': { amount: 0, count: 0 },
    };

    for (const lead of filteredLeads) {
      const target = totals[lead.paymentMethod] ?? totals['Lead Web'];
      target.count += 1;
      target.amount += lead.amountDzd;
    }

    const totalCount =
      totals.CIB.count +
      totals.Edahabia.count +
      totals['SMS Crédit'].count +
      totals['Carte Abonnement'].count +
      totals['Lead Web'].count;
    const totalAmount =
      totals.CIB.amount +
      totals.Edahabia.amount +
      totals['SMS Crédit'].amount +
      totals['Carte Abonnement'].amount +
      totals['Lead Web'].amount;

    const channels: PaymentMethod[] = [
      'CIB',
      'Edahabia',
      'SMS Crédit',
      'Carte Abonnement',
      'Lead Web',
    ];

    return channels.map((channel) => ({
      channel,
      amount: totals[channel].amount,
      count: totals[channel].count,
      color: CHANNEL_COLORS[channel],
      percentAmount:
        totalAmount > 0 ? (totals[channel].amount / totalAmount) * 100 : 0,
      percentCount:
        totalCount > 0 ? (totals[channel].count / totalCount) * 100 : 0,
    }));
  }, [filteredLeads]);

  const pieSlices = useMemo(
    () =>
      paymentMethodDistribution.filter((item) =>
        chartMetric === 'amount' ? item.amount > 0 : item.count > 0,
      ),
    [paymentMethodDistribution, chartMetric],
  );

  const wilayaDistribution = useMemo<WilayaDistributionItem[]>(() => {
    const map = new Map<string, { wilaya: string; count: number; amount: number }>();
    let totalCount = 0;
    let totalAmount = 0;

    for (const lead of filteredLeads) {
      const raw = (lead.wilaya || 'Alger').trim() || 'Alger';
      const normalizedKey = raw.toLowerCase();
      const existing = map.get(normalizedKey);
      if (existing) {
        existing.count += 1;
        existing.amount += lead.amountDzd;
      } else {
        map.set(normalizedKey, {
          wilaya: raw,
          count: 1,
          amount: lead.amountDzd,
        });
      }
      totalCount += 1;
      totalAmount += lead.amountDzd;
    }

    return Array.from(map.values())
      .map((entry) => ({
        ...entry,
        percentCount: totalCount > 0 ? (entry.count / totalCount) * 100 : 0,
        percentAmount: totalAmount > 0 ? (entry.amount / totalAmount) * 100 : 0,
      }))
      .sort((a, b) =>
        chartMetric === 'amount'
          ? b.amount - a.amount || b.count - a.count
          : b.count - a.count || b.amount - a.amount,
      );
  }, [filteredLeads, chartMetric]);

  const handleExportJson = () => {
    const json = formatLogsJson(leads, logs);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mcldz-leads-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const csv = leadsToCsv(filteredLeads);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mcldz-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!fullName.trim() || !phone.trim()) {
      setFormError('Nom complet et téléphone requis.');
      return;
    }
    try {
      await onAddLead({
        fullName,
        phone,
        wilaya,
        category,
        projectTitle: projectTitle || 'Demande directe',
        amountDzd,
        paymentMethod,
      });
      setFullName('');
      setPhone('');
      setProjectTitle('');
      setShowForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Impossible d’ajouter le lead.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar & Summary */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            01. Tendances leads & paiements CIB / Edahabia
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {filteredLeads.length} enregistrement(s) · Volume global :{' '}
            {totalVolumeDzd.toLocaleString('fr-FR')} DZD
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenSmsCredits}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E95420]/40 bg-[#E95420]/10 hover:bg-[#E95420]/20 text-xs font-semibold text-[#E95420] dark:text-[#FF9C78] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span className="tabular-nums">Crédits SMS ({smsBalance})</span>
          </button>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Ajouter un lead</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>JSON complet</span>
          </button>
        </div>
      </section>

      {/* Recharts Analytics Panel */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Période ({periodDays}j) : </span>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {periodTotals.totalCount} entrées · {periodTotals.totalDzd.toLocaleString('fr-FR')} DZD
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Encaissements CIB/Edahabia : </span>
              <span className="font-mono font-semibold tabular-nums text-[#E95420]">
                {periodTotals.cibEdahabiaCount} tx · {periodTotals.cibEdahabiaDzd.toLocaleString('fr-FR')} DZD
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {([7, 14, 30] as PeriodDays[]).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setPeriodDays(days)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    periodDays === days
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {days} jours
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setChartMetric('amount')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  chartMetric === 'amount'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Montant (DZD)
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('count')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  chartMetric === 'count'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Volume (Nb)
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Daily Trend AreaChart */}
          <div className="lg:col-span-8 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Évolution journalière par canal</span>
              <span className="font-mono">
                CIB · Edahabia · SMS Crédit · Carte Abonnement · Lead Web
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={dailySeries}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="gradCib" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E95420" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#E95420" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradEdahabia" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16A34A" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradSms" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradRecharge" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D97706" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#D97706" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradLeadWeb" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(148, 163, 184, 0.18)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                    width={54}
                    tickFormatter={(v) =>
                      chartMetric === 'amount'
                        ? v >= 1000
                          ? `${Math.round(v / 1000)}k`
                          : String(v)
                        : String(v)
                    }
                  />
                  <Tooltip content={<TrendTooltip metric={chartMetric} />} />
                  <Area
                    type="monotone"
                    dataKey={chartMetric === 'amount' ? 'cibAmount' : 'cibCount'}
                    name="CIB"
                    stroke="#E95420"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#gradCib)"
                  />
                  <Area
                    type="monotone"
                    dataKey={chartMetric === 'amount' ? 'edahabiaAmount' : 'edahabiaCount'}
                    name="Edahabia"
                    stroke="#16A34A"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#gradEdahabia)"
                  />
                  <Area
                    type="monotone"
                    dataKey={chartMetric === 'amount' ? 'smsAmount' : 'smsCount'}
                    name="SMS Crédit"
                    stroke="#7C3AED"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#gradSms)"
                  />
                  <Area
                    type="monotone"
                    dataKey={chartMetric === 'amount' ? 'rechargeAmount' : 'rechargeCount'}
                    name="Carte Abonnement"
                    stroke="#D97706"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#gradRecharge)"
                  />
                  <Area
                    type="monotone"
                    dataKey={chartMetric === 'amount' ? 'leadWebAmount' : 'leadWebCount'}
                    name="Lead Web"
                    stroke="#2563EB"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#gradLeadWeb)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Channel Breakdown BarChart */}
          <div className="lg:col-span-4 space-y-2">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Répartition sur {periodDays} jours
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={channelSummary}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(148, 163, 184, 0.18)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="channel"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                    width={48}
                    tickFormatter={(v) =>
                      chartMetric === 'amount'
                        ? v >= 1000
                          ? `${Math.round(v / 1000)}k`
                          : String(v)
                        : String(v)
                    }
                  />
                  <Tooltip content={<TrendTooltip metric={chartMetric} />} />
                  <Bar
                    dataKey={chartMetric === 'amount' ? 'amount' : 'count'}
                    name={chartMetric === 'amount' ? 'Total DZD' : 'Transactions'}
                    fill="#E95420"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Stored Leads Payment Method Distribution PieChart */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Répartition des méthodes de paiement (leads stockés)
            </span>
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {filteredLeads.length} lead(s) · {totalVolumeDzd.toLocaleString('fr-FR')} DZD
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 h-64 w-full">
              {pieSlices.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                  Aucune donnée de paiement pour ce filtre.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieSlices}
                      dataKey={chartMetric === 'amount' ? 'amount' : 'count'}
                      nameKey="channel"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={88}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {pieSlices.map((entry) => (
                        <Cell key={entry.channel} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<PieMethodTooltip metric={chartMetric} />} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="lg:col-span-7 divide-y divide-slate-100 dark:divide-slate-800">
              {paymentMethodDistribution.map((slice) => {
                const pct =
                  chartMetric === 'amount' ? slice.percentAmount : slice.percentCount;
                return (
                  <div key={slice.channel} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-4 text-xs">
                      <div className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: slice.color }}
                        />
                        <span>{slice.channel}</span>
                      </div>
                      <div className="flex items-center gap-4 font-mono tabular-nums">
                        <span className="text-slate-500 dark:text-slate-400">
                          {slice.count} tx
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {slice.amount.toLocaleString('fr-FR')} DZD
                        </span>
                        <span className="w-12 text-right font-semibold text-slate-700 dark:text-slate-300">
                          {pct.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(0, Math.min(100, pct))}%`,
                          backgroundColor: slice.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Geographic Leads Distribution by Wilaya BarChart */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Répartition géographique des leads par wilaya
            </span>
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {wilayaDistribution.length} wilaya(s)
              {wilayaDistribution[0]
                ? ` · Top : ${wilayaDistribution[0].wilaya} (${wilayaDistribution[0].count} lead${wilayaDistribution[0].count > 1 ? 's' : ''})`
                : ''}
            </span>
          </div>

          {wilayaDistribution.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
              Aucune donnée géographique disponible pour ce filtre.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={wilayaDistribution}
                    margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(148, 163, 184, 0.18)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="wilaya"
                      tick={{ fontSize: 11, fill: '#94a3b8' }}
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                      tickFormatter={(val: string) =>
                        val.length > 11 ? `${val.slice(0, 10)}…` : val
                      }
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#94a3b8' }}
                      axisLine={false}
                      tickLine={false}
                      width={48}
                      allowDecimals={false}
                      tickFormatter={(v) =>
                        chartMetric === 'amount'
                          ? v >= 1000
                            ? `${Math.round(v / 1000)}k`
                            : String(v)
                          : String(v)
                      }
                    />
                    <Tooltip content={<WilayaBarTooltip metric={chartMetric} />} />
                    <Bar
                      dataKey={chartMetric === 'amount' ? 'amount' : 'count'}
                      name={chartMetric === 'amount' ? 'Montant DZD' : 'Leads'}
                      radius={[6, 6, 0, 0]}
                    >
                      {wilayaDistribution.map((entry, idx) => (
                        <Cell
                          key={entry.wilaya}
                          fill={idx === 0 ? '#E95420' : '#0284C7'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="lg:col-span-5 divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto pr-1">
                {wilayaDistribution.map((item, idx) => {
                  const pct =
                    chartMetric === 'amount' ? item.percentAmount : item.percentCount;
                  return (
                    <div
                      key={item.wilaya}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`font-mono text-[11px] tabular-nums w-5 shrink-0 ${
                            idx === 0
                              ? 'text-[#E95420] font-bold'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                          {item.wilaya}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 font-mono tabular-nums shrink-0">
                        <span className="text-slate-500 dark:text-slate-400">
                          {item.count} lead{item.count > 1 ? 's' : ''}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {item.amount.toLocaleString('fr-FR')} DZD
                        </span>
                        <span className="w-11 text-right text-slate-600 dark:text-slate-300">
                          {pct.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {showForm && (
        <form
          onSubmit={handleCreateLead}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Nom complet
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Karim Ziani"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Téléphone DZ
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0550 11 22 33"
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Wilaya (58)
            </label>
            <select
              aria-label="Wilaya du lead"
              value={wilaya}
              onChange={(e) => setWilaya(e.target.value)}
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            >
              {WILAYAS_58.map((w) => (
                <option key={w.code} value={w.name}>
                  {w.code} — {w.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Projet
            </label>
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="Fatora Cloud"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Catégorie
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as BusinessCategory)}
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            >
              {MCLDZ_CONFIG.categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Canal
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            >
              <option value="Lead Web">Lead Web</option>
              <option value="CIB">CIB</option>
              <option value="Edahabia">Edahabia</option>
              <option value="SMS Crédit">SMS Crédit</option>
              <option value="Carte Abonnement">Carte Abonnement</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Montant (DZD)
            </label>
            <input
              type="number"
              min={100}
              value={amountDzd}
              onChange={(e) => setAmountDzd(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            />
          </div>
          <button
            type="submit"
            className="py-2 px-4 rounded-lg bg-[#E95420] text-white text-xs font-semibold cursor-pointer"
          >
            Enregistrer
          </button>
          {formError && (
            <div className="sm:col-span-2 lg:col-span-4 text-xs text-red-600 dark:text-red-400">
              {formError}
            </div>
          )}
        </form>
      )}

      {/* Search, Wilaya & Category Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-fit">
          {(['Toutes', ...MCLDZ_CONFIG.categories] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <select
            aria-label="Filtrer par wilaya"
            value={wilayaFilter}
            onChange={(e) => setWilayaFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 cursor-pointer"
          >
            <option value="Toutes">Toutes les wilayas (58)</option>
            {WILAYAS_58.map((w) => (
              <option key={w.code} value={w.name}>
                {w.code} — {w.name}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-56">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un client..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>
      </div>

      {/* High-density Leads Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-9 rounded-md bg-slate-100 dark:bg-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Aucun lead enregistré pour ce filtre.
            </p>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="text-xs font-semibold text-[#E95420] hover:underline cursor-pointer"
            >
              Enregistrer une première entrée
            </button>
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 font-medium">Client</th>
                <th className="py-3 px-4 font-medium">Téléphone</th>
                <th className="py-3 px-4 font-medium">Projet & Secteur</th>
                <th className="py-3 px-4 font-medium">Méthode</th>
                <th className="py-3 px-4 font-medium text-right">Date</th>
                <th className="py-3 px-4 font-medium text-right">Montant</th>
                <th className="py-3 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredLeads.map((lead) => (
                <tr
                  key={lead.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-2.5 px-4">
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      {lead.fullName}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      {lead.wilaya}
                    </div>
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    <div>{lead.phone}</div>
                    {lead.operator && (
                      <div className="text-[11px] text-slate-500">{lead.operator}</div>
                    )}
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="font-medium text-slate-800 dark:text-slate-200">
                      {lead.projectTitle}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      {lead.category}
                    </div>
                  </td>
                  <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">
                    {lead.paymentMethod} · {lead.status}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {new Date(lead.createdAt).toLocaleDateString('fr-FR', {
                      day: '2-digit',
                      month: 'short',
                    })}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {lead.amountDzd.toLocaleString('fr-FR')} DZD
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onQuickNotifyLead(lead)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-medium cursor-pointer"
                        title={`Envoyer une notification SMS à ${lead.fullName}`}
                      >
                        <MessageSquare className="h-3 w-3 text-[#E95420]" />
                        <span>SMS</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteLead(lead.id)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                        aria-label={`Supprimer ${lead.fullName}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* System Logs Table */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          02. Journal d’activité JSON (logger.ts)
        </h3>
        <div className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs">
          {logs.slice(0, 12).map((entry) => (
            <div
              key={entry.id}
              className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-slate-400 tabular-nums shrink-0">
                  {new Date(entry.timestamp).toLocaleTimeString('fr-FR')}
                </span>
                <span
                  className={
                    entry.level === 'ERROR'
                      ? 'text-red-500 font-semibold shrink-0'
                      : entry.level === 'OK'
                        ? 'text-emerald-600 dark:text-emerald-400 font-semibold shrink-0'
                        : 'text-slate-500 dark:text-slate-400 shrink-0'
                  }
                >
                  [{entry.module}/{entry.level}]
                </span>
                <span className="text-slate-800 dark:text-slate-200 truncate">
                  {entry.message}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
