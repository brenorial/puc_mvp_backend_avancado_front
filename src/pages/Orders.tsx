import { useEffect, useMemo, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import apiClient from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Eye, Trash2, XCircle, CheckCircle2, RefreshCw } from "lucide-react";

type OrderItem = { id: number; title: string; price: number; qty: number };
type OrderOut = {
  id: number;
  user_id: number;
  total: number;
  status: string;
  items_json: string; // stringify de { items: OrderItem[] }
  created_at: string;
  updated_at: string;
};

const currency = (n: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);

const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

const STATUS_OPTIONS = ["created", "paid", "shipped", "canceled"] as const;
type StatusType = typeof STATUS_OPTIONS[number];

function parseItems(items_json: string): OrderItem[] {
  try {
    const obj = JSON.parse(items_json);
    return Array.isArray(obj?.items) ? obj.items as OrderItem[] : [];
  } catch {
    return [];
  }
}

function StatusBadge({ status }: { status: string }) {
  const cls =
    status === "paid" ? "bg-emerald-600" :
    status === "shipped" ? "bg-blue-600" :
    status === "canceled" ? "bg-red-600" :
    "bg-gray-600";
  return <Badge className={`${cls} text-white capitalize`}>{status}</Badge>;
}

export default function Orders() {
  const [orders, setOrders] = useState<OrderOut[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // filtros / ordenação / paginação
  const [statusEq, setStatusEq] = useState<string>("");
  const [sort, setSort] = useState<string>("-created_at");
  const [limit, setLimit] = useState<number>(10);
  const [page, setPage] = useState<number>(0); // 0-based

  const offset = page * limit;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    const qs = new URLSearchParams();
    qs.set("limit", String(limit));
    qs.set("offset", String(offset));
    if (statusEq) qs.set("status_eq", statusEq);
    if (sort) qs.set("sort", sort);

    const res = await apiClient.request<OrderOut[]>(`/orders?${qs.toString()}`);
    if (res.error) {
      setError(res.error);
      setOrders([]);
    } else {
      setOrders(res.data || []);
    }
    setLoading(false);
  }, [limit, offset, statusEq, sort]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const canPrev = page > 0;
  const canNext = orders.length >= limit; // não temos total; assume próximo enquanto esta página vem cheia

  const onCancel = async (id: number) => {
    if (!confirm("Cancelar este pedido?")) return;
    const res = await apiClient.request<OrderOut>(`/orders/${id}`, {
      method: "PUT",
      body: { status: "canceled" }
    });
    if (res.error) alert(res.error);
    await fetchOrders();
  };

  const onMarkPaid = async (id: number) => {
    const res = await apiClient.request<OrderOut>(`/orders/${id}`, {
      method: "PUT",
      body: { status: "paid" }
    });
    if (res.error) alert(res.error);
    await fetchOrders();
  };

  const onDelete = async (id: number) => {
    if (!confirm("Excluir este pedido? Esta ação não pode ser desfeita.")) return;
    const res = await apiClient.request<void>(`/orders/${id}`, { method: "DELETE" });
    if (res.error) alert(res.error);
    // se a página ficou vazia após excluir, volta uma página
    if (orders.length === 1 && page > 0) setPage(page - 1);
    else await fetchOrders();
  };

  const [expanded, setExpanded] = useState<number | null>(null);

  const totalRevenuePage = useMemo(
    () => orders.reduce((acc, o) => acc + (o.total || 0), 0),
    [orders]
  );

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="outline" asChild><Link to="/"><ArrowLeft className="h-4 w-4 mr-2" />Voltar</Link></Button>
          <h1 className="text-2xl font-bold">Meus Pedidos</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={fetchOrders}>
            <RefreshCw className="h-4 w-4 mr-2" /> Atualizar
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col">
          <label className="text-xs text-muted-foreground mb-1">Status</label>
          <select
            className="border px-3 py-2 rounded min-w-[160px]"
            value={statusEq}
            onChange={(e)=> { setStatusEq(e.target.value); setPage(0); }}
          >
            <option value="">Todos</option>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="flex flex-col">
          <label className="text-xs text-muted-foreground mb-1">Ordenar por</label>
          <select
            className="border px-3 py-2 rounded min-w-[200px]"
            value={sort}
            onChange={(e)=> { setSort(e.target.value); setPage(0); }}
          >
            <option value="-created_at">Mais recentes</option>
            <option value="created_at">Mais antigos</option>
            <option value="-total">Maior total</option>
            <option value="total">Menor total</option>
            <option value="status">Status (A→Z)</option>
            <option value="-status">Status (Z→A)</option>
            <option value="id">ID (crescente)</option>
            <option value="-id">ID (decrescente)</option>
          </select>
        </div>

        <div className="flex flex-col">
          <label className="text-xs text-muted-foreground mb-1">Itens por página</label>
          <select
            className="border px-3 py-2 rounded min-w-[120px]"
            value={limit}
            onChange={(e)=> { setLimit(Number(e.target.value)); setPage(0); }}
          >
            {[5,10,20,50].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>

      {/* Tabela */}
      <div className="border rounded">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left bg-gray-50">
                <th className="p-2">#ID</th>
                <th className="p-2">Criado em</th>
                <th className="p-2">Total</th>
                <th className="p-2">Status</th>
                <th className="p-2">Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={5} className="p-4 text-center text-muted-foreground">Carregando...</td></tr>
              )}
              {error && !loading && (
                <tr><td colSpan={5} className="p-4 text-center text-red-600">{error}</td></tr>
              )}
              {!loading && !error && orders.length === 0 && (
                <tr><td colSpan={5} className="p-4 text-center text-muted-foreground">Nenhum pedido encontrado.</td></tr>
              )}

              {!loading && !error && orders.map((o) => (
                <FragmentRow
                  key={o.id}
                  order={o}
                  expanded={expanded === o.id}
                  onToggle={() => setExpanded(expanded === o.id ? null : o.id)}
                  onCancel={() => onCancel(o.id)}
                  onMarkPaid={() => onMarkPaid(o.id)}
                  onDelete={() => onDelete(o.id)}
                />
              ))}
            </tbody>
          </table>
        </div>

        {/* Rodapé da tabela */}
        <div className="flex items-center justify-between p-3 border-t text-sm">
          <div>
            Página <b>{page + 1}</b> — Total nesta página: <b>{orders.length}</b> — Receita da página: <b>{currency(totalRevenuePage)}</b>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" disabled={!canPrev} onClick={()=> setPage(p => Math.max(0, p-1))}>Anterior</Button>
            <Button variant="outline" disabled={!canNext} onClick={()=> setPage(p => p+1)}>Próxima</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Row com detalhe de itens ---
function FragmentRow(props: {
  order: OrderOut;
  expanded: boolean;
  onToggle: () => void;
  onCancel: () => Promise<void> | void;
  onMarkPaid: () => Promise<void> | void;
  onDelete: () => Promise<void> | void;
}) {
  const { order, expanded, onToggle, onCancel, onMarkPaid, onDelete } = props;
  const items = useMemo(() => parseItems(order.items_json), [order.items_json]);
  const isCanceled = order.status === "canceled";
  const isPaid = order.status === "paid";

  return (
    <>
      <tr className="border-t">
        <td className="p-2 font-medium">#{order.id}</td>
        <td className="p-2">{fmtDateTime(order.created_at)}</td>
        <td className="p-2">{currency(order.total)}</td>
        <td className="p-2"><StatusBadge status={order.status} /></td>
        <td className="p-2">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={onToggle}>
              <Eye className="h-4 w-4 mr-1" /> {expanded ? "Ocultar" : "Detalhes"}
            </Button>
            <Button variant="outline" size="sm" onClick={onMarkPaid} disabled={isPaid || isCanceled} title="Marcar como pago">
              <CheckCircle2 className="h-4 w-4 mr-1" /> Pagar
            </Button>
            <Button variant="outline" size="sm" onClick={onCancel} disabled={isCanceled} title="Cancelar pedido">
              <XCircle className="h-4 w-4 mr-1" /> Cancelar
            </Button>
            <Button variant="destructive" size="sm" onClick={onDelete} title="Excluir pedido">
              <Trash2 className="h-4 w-4 mr-1" /> Excluir
            </Button>
          </div>
        </td>
      </tr>

      {expanded && (
        <tr className="bg-gray-50/60">
          <td colSpan={5} className="p-3">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left">
                    <th className="p-2">Item</th>
                    <th className="p-2">Qtd</th>
                    <th className="p-2">Preço</th>
                    <th className="p-2">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it, idx) => (
                    <tr key={idx} className="border-t">
                      <td className="p-2">{it.title}</td>
                      <td className="p-2">{it.qty}</td>
                      <td className="p-2">{currency(it.price)}</td>
                      <td className="p-2">{currency(it.price * it.qty)}</td>
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr><td colSpan={4} className="p-3 text-muted-foreground">Sem itens registrados para este pedido.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
