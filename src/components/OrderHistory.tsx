import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Clock, Package, Truck, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Order } from '../hooks/useCart';
import { toast } from '../hooks/use-toast';
import apiClient from '../lib/api';

async function handleUpdateStatus(id: number, status: 'paid' | 'shipped') {
  try {
    await apiClient.updateOrder(id, { status });
    toast({ title: 'Pedido atualizado', description: `Status alterado para ${status}` });
    window.location.reload();
  } catch (e: any) {
    toast({ title: 'Erro ao atualizar', description: String(e?.message || e), variant: 'destructive' });
  }
}

async function handleCancel(id: number) {
  try {
    await apiClient.deleteOrder(id);
    toast({ title: 'Pedido cancelado', description: `Pedido ${id} removido` });
    window.location.reload();
  } catch (e: any) {
    toast({ title: 'Erro ao cancelar', description: String(e?.message || e), variant: 'destructive' });
  }
}

const statusIcons = {
  created: Clock,
  paid: Package,
  shipped: Truck,
  canceled: XCircle,
};

const statusLabels = {
  created: 'Criado',
  paid: 'Pago',
  shipped: 'Enviado',
  canceled: 'Cancelado',
};

const statusColors = {
  created: 'bg-warning/20 text-warning border-warning/30',
  paid: 'bg-primary/20 text-primary border-primary/30',
  shipped: 'bg-success/20 text-success border-success/30',
  canceled: 'bg-destructive/20 text-destructive border-destructive/30',
};

export function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  const fetchOrders = async () => {
    if (!isAuthenticated) return;
    
    setIsLoading(true);
    try {
      const response = await apiClient.getOrders({ sort: '-created_at' });
      
      if (response.error) {
        toast({
          title: "Erro ao carregar pedidos",
          description: response.error,
          variant: "destructive",
        });
        return;
      }

      if (response.data) {
        setOrders(response.data as Order[]);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast({
        title: "Erro ao carregar pedidos",
        description: "Não foi possível carregar seus pedidos.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [isAuthenticated]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const parseOrderItems = (itemsJson: string) => {
    try {
      const parsed = JSON.parse(itemsJson);
      return parsed.items || [];
    } catch (error) {
      console.error('Error parsing order items:', error);
      return [];
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Faça login para ver seus pedidos</h3>
        <p className="text-muted-foreground">
          Entre na sua conta para visualizar o histórico de pedidos.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-6 w-6 animate-spin mr-2" />
        <span>Carregando pedidos...</span>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Nenhum pedido encontrado</h3>
        <p className="text-muted-foreground">
          Quando você fizer um pedido, ele aparecerá aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-display font-bold">Meus Pedidos</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchOrders}
          disabled={isLoading}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Atualizar
        </Button>
      </div>

      <div className="grid gap-4">
        {orders.map((order) => {
          const StatusIcon = statusIcons[order.status as keyof typeof statusIcons];
          const items = parseOrderItems(order.items_json);
          
          return (
            <Card key={order.id} className="card-elegant">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    Pedido #{order.id}
                  </CardTitle>
                  <Badge className={statusColors[order.status as keyof typeof statusColors]}>
                    <StatusIcon className="h-3 w-3 mr-1" />
                    {statusLabels[order.status as keyof typeof statusLabels]}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>Criado em {formatDate(order.created_at)}</span>
                  <span>•</span>
                  <span className="font-semibold text-primary">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <h4 className="font-medium text-sm">Itens do pedido:</h4>
                  {items.map((item: any, index: number) => (
                    <div key={index} className="flex justify-between items-center py-2">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.title}</p>
                        <p className="text-xs text-muted-foreground">
                          Quantidade: {item.qty}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-sm">
                          {formatPrice(item.price * item.qty)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatPrice(item.price)} cada
                        </p>
                      </div>
                    </div>
                  ))}
                  
                  <Separator />
                  
                  <div className="flex justify-between items-center font-semibold">
                    <span>Total</span>
                    <span className="text-primary">{formatPrice(order.total)}</span>
                  </div>
                </div>

                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" onClick={() => handleUpdateStatus(order.id, 'paid')}>Marcar como Pago</Button>
                    <Button variant="outline" onClick={() => handleUpdateStatus(order.id, 'shipped')}>Marcar como Enviado</Button>
                    <Button variant="destructive" onClick={() => handleCancel(order.id)}>Cancelar Pedido</Button>
                  </div>

              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}