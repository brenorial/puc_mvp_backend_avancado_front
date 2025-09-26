import { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import apiClient from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip,
  BarChart, Bar, Legend,
} from "recharts";

// --------- Types ---------
type Summary = {
  total_orders: number;
  total_revenue: number;
  avg_order_value: number;
  status_counts: Record<string, number>;
};
type SeriesPoint = { date: string; count: number; revenue: number };
type TopItem = { title: string; qty: number; revenue: number };
type Metrics = { summary: Summary; series_last_days: SeriesPoint[]; top_items: TopItem[] };

type Candle = { time: string; open: number; high: number; low: number; close: number; volume: number };
type Quote = { symbol: string; last: number | null; timestamp: string };

// --------- Helpers ---------
const currency = (n: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);

const shortDate = (iso: string) => {
  try { return new Date(iso).toLocaleDateString(); } catch { return iso; }
};

const SYMBOL_REGEX = /^[A-Za-z0-9.=_-]{2,15}$/;
const isLikelyValidSymbol = (s: string) => SYMBOL_REGEX.test(s) && /[A-Za-z]/.test(s);

// --------- Component ---------
export default function Finance() {
  // Orders analytics
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [days, setDays] = useState(30);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [errorOrders, setErrorOrders] = useState<string | null>(null);

  const fetchMetrics = useCallback(async () => {
    setLoadingOrders(true);
    setErrorOrders(null);
    const res = await apiClient.request<Metrics>(`/orders/metrics?days=${days}`);
    if (res.error) {
      setErrorOrders(res.error);
      setMetrics(null);
    } else {
      setMetrics(res.data as Metrics);
    }
    setLoadingOrders(false);
  }, [days]);

  useEffect(() => { fetchMetrics(); }, [fetchMetrics]);

  // Finance (yfinance)
  const [symbol, setSymbol] = useState("USDBRL=X");
  const [period, setPeriod] = useState("1mo");
  const [interval, setInterval] = useState("1d");
  const [candles, setCandles] = useState<Candle[]>([]);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loadingFin, setLoadingFin] = useState(false);
  const [errorFin, setErrorFin] = useState<string | null>(null);

  const presetSymbols = useMemo(() => ["USDBRL=X", "PETR4.SA", "VALE3.SA", "^BVSP"], []);

  const fetchFinance = useCallback(async () => {
    const s = symbol.trim().toUpperCase();
    if (!isLikelyValidSymbol(s)) {
      setErrorFin("Símbolo inválido. Ex.: PETR4.SA, VALE3.SA, USDBRL=X");
      setCandles([]);
      setQuote(null);
      return;
    }
    setLoadingFin(true);
    setErrorFin(null);
    try {
      const [h, q] = await Promise.all([
        apiClient.request<{ symbol: string; candles: Candle[] }>(
          `/finance/history?symbol=${encodeURIComponent(s)}&period=${period}&interval=${interval}`
        ),
        apiClient.request<Quote>(`/finance/quote?symbol=${encodeURIComponent(s)}`)
      ]);
      if (h.error) {
        setErrorFin(h.error);
        setCandles([]);
      } else {
        setCandles((h.data?.candles || []) as Candle[]);
        if (!h.data?.candles?.length) setErrorFin("Sem dados para este símbolo/período.");
      }
      if (q.error) {
        // não derruba a tela, só mostra msg se quiser
      } else {
        setQuote(q.data as Quote);
      }
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      setErrorFin(message);
      setCandles([]);
      setQuote(null);
    } finally {
      setLoadingFin(false);
    }
  }, [symbol, period, interval]);

  useEffect(() => { fetchFinance(); }, []); // carrega inicial

  // Transforma dados para gráficos
  const seriesRevenue = (metrics?.series_last_days || []).map(p => ({
    date: shortDate(p.date), revenue: Number(p.revenue?.toFixed?.(2) ?? p.revenue)
  }));

  const statusData = useMemo(() => {
    const m = metrics?.summary?.status_counts || {};
    return Object.keys(m).map(k => ({ status: k, count: m[k] }));
  }, [metrics]);

  const finSeries = candles.map(c => ({ date: shortDate(c.time), close: c.close }));

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header com Voltar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="outline" asChild>
            <Link to="/"><ArrowLeft className="h-4 w-4 mr-2" /> Voltar</Link>
          </Button>
          <h1 className="text-2xl font-bold">Dashboard</h1>
        </div>
      </div>

      {/* ---- KPIs de Pedidos ---- */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">Pedidos</h2>
          <div className="flex items-center gap-2">
            <label className="text-sm text-muted-foreground">Janela (dias)</label>
            <input
              type="number"
              min={7}
              max={180}
              className="border px-2 py-1 rounded w-20"
              value={days}
              onChange={(e)=>setDays(Math.max(7, Math.min(180, Number(e.target.value||30))))}
            />
            <Button onClick={fetchMetrics} disabled={loadingOrders}>
              {loadingOrders ? "Atualizando..." : "Atualizar"}
            </Button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="border rounded p-4">
            <div className="text-sm text-muted-foreground">Pedidos</div>
            <div className="text-2xl font-semibold">
              {metrics?.summary.total_orders ?? "-"}
            </div>
          </div>
          <div className="border rounded p-4">
            <div className="text-sm text-muted-foreground">Receita</div>
            <div className="text-2xl font-semibold">
              {metrics ? currency(metrics.summary.total_revenue) : "-"}
            </div>
          </div>
          <div className="border rounded p-4">
            <div className="text-sm text-muted-foreground">Ticket médio</div>
            <div className="text-2xl font-semibold">
              {metrics ? currency(metrics.summary.avg_order_value) : "-"}
            </div>
          </div>
        </div>

        {/* Charts: Receita por dia + Status por quantidade */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="border rounded p-4">
            <h3 className="font-semibold mb-2">Receita diária (últimos {days} dias)</h3>
            {seriesRevenue.length ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={seriesRevenue}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="revenue" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : <p className="text-sm text-muted-foreground">Sem pedidos no período.</p>}
          </div>

          <div className="border rounded p-4">
            <h3 className="font-semibold mb-2">Pedidos por status</h3>
            {statusData.length ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="status" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : <p className="text-sm text-muted-foreground">Sem dados.</p>}
          </div>
        </div>

        {/* Top itens */}
        <div className="border rounded p-4">
          <h3 className="font-semibold mb-2">Itens mais vendidos</h3>
          {metrics && metrics.top_items.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left">
                    <th className="p-2">Item</th>
                    <th className="p-2">Quantidade</th>
                    <th className="p-2">Receita</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.top_items.map((it) => (
                    <tr key={it.title} className="odd:bg-gray-50">
                      <td className="p-2">{it.title}</td>
                      <td className="p-2">{it.qty}</td>
                      <td className="p-2">{currency(it.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="text-sm text-muted-foreground">Sem itens vendidos.</p>}
        </div>

        {errorOrders && <p className="text-red-600">{errorOrders}</p>}
      </section>

      {/* ---- Mercado (yfinance) ---- */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Mercado (yfinance)</h2>

        <div className="flex flex-wrap items-center gap-2">
          <input
            className={`border px-3 py-2 rounded w-60`}
            value={symbol}
            onChange={(e)=> setSymbol(e.target.value.toUpperCase())}
            placeholder="Ex: PETR4.SA, VALE3.SA, USDBRL=X"
          />
          <select className="border px-2 py-2 rounded" value={period} onChange={e=>setPeriod(e.target.value)}>
            {["1mo","3mo","6mo","1y","2y","5y","10y","ytd","max"].map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="border px-2 py-2 rounded" value={interval} onChange={e=>setInterval(e.target.value)}>
            {["1d","5d","1wk","1mo","3mo"].map(i => <option key={i} value={i}>{i}</option>)}
          </select>
          <Button onClick={fetchFinance} disabled={loadingFin}> {loadingFin ? "Carregando..." : "Buscar"} </Button>

          {/* presets */}
          <div className="flex gap-1">
            {presetSymbols.map(ps => (
              <Button key={ps} variant="outline" onClick={()=>{ setSymbol(ps); }} className="h-9">
                {ps}
              </Button>
            ))}
          </div>
        </div>

        {/* Quote atual */}
        <div className="border rounded p-4">
          <div className="text-sm text-muted-foreground">Cotação atual ({symbol})</div>
          <div className="text-2xl font-semibold">
            {quote?.last != null ? quote.last.toLocaleString("pt-BR") : "—"}
            <span className="text-xs text-muted-foreground ml-2">{quote?.timestamp ? shortDate(quote.timestamp) : ""}</span>
          </div>
        </div>

        {/* Gráfico de fechamento */}
        <div className="border rounded p-4">
          <h3 className="font-semibold mb-2">Fechamento — {symbol} ({period}/{interval})</h3>
          {candles.length ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={finSeries}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="close" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {errorFin || "Sem dados para este símbolo/período."}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
