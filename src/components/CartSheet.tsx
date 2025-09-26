import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { Button } from './ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from './ui/alert-dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { useCart } from '../hooks/useCart';
import { useState } from 'react';
import cartIllustration from '../assets/cart-illustration.jpg';
import { Link } from "react-router-dom";

interface CartSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export function CartSheet({ isOpen, onOpenChange, children }: CartSheetProps) {
  const { cartItems, cartTotal, updateQuantity, removeFromCart, createOrder, isLoading } = useCart();
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [showCongrats, setShowCongrats] = useState(false);
  const [lastOrderId, setLastOrderId] = useState<number | null>(null);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);

  const handleCreateOrder = async () => {
    setIsCreatingOrder(true);
    try {
      const order = await createOrder();

      // Mostra o pop-up (mesmo que a API não retorne id)
      setLastOrderId(order?.id ?? null);
      setShowCongrats(true);

      // Fecha o Sheet no próximo tick (evita conflito visual)
      setTimeout(() => onOpenChange(false), 0);
    } finally {
      setIsCreatingOrder(false);
    }
  };

  return (
    <>
      <Sheet open={isOpen} onOpenChange={onOpenChange}>
        <SheetTrigger asChild>{children}</SheetTrigger>

        {/* largura + padding responsivos, sem ultrapassar viewport */}
        <SheetContent
          side="right"
          className="
            w-full
            p-0 md:p-6
            sm:max-w-md
            max-w-[calc(100vw-1rem)]
            flex flex-col
          "
        >
          {/* Cabeçalho sticky (permanece visível ao rolar) */}
          <SheetHeader className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border p-4 md:p-0">
            <SheetTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              <span>Carrinho de Compras</span>
              {cartItems.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {cartItems.length} {cartItems.length === 1 ? 'item' : 'itens'}
                </Badge>
              )}
            </SheetTitle>
          </SheetHeader>

          {/* Corpo */}
          <div className="flex-1 flex flex-col min-h-0">
            {cartItems.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center space-y-6 text-center p-8">
                <div className="relative">
                  <img
                    src={cartIllustration}
                    alt="Carrinho vazio"
                    className="w-32 h-32 object-contain opacity-80"
                  />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold">Seu carrinho está vazio</h3>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    Adicione alguns produtos para começar suas compras incríveis!
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Itens do carrinho — rolagem própria */}
                <div className="flex-1 overflow-auto py-4 space-y-4">
                  {cartItems.map((item) => (
                    <div key={item.id} className="card-elegant p-3 md:p-4 space-y-3">
                      {/* Grid melhora responsividade no mobile */}
                      <div
                        className="
                          grid grid-cols-[64px_1fr_auto]
                          md:grid-cols-[80px_1fr_auto]
                          gap-3 md:gap-4 items-start
                        "
                      >
                        <div className="col-span-1">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-16 w-16 md:h-20 md:w-20 object-contain rounded-lg border border-border/50 bg-muted/30 p-2"
                          />
                        </div>

                        <div className="col-span-1 min-w-0">
                          <h4 className="font-medium text-sm md:text-base line-clamp-2">{item.title}</h4>
                          <p className="text-base md:text-lg font-semibold text-primary mt-1">
                            {formatPrice(item.price)}
                          </p>
                        </div>

                        <div className="col-span-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFromCart(item.id)}
                            className="text-muted-foreground hover:text-destructive hover-scale"
                            aria-label="Remover do carrinho"
                          >
                            <Trash2 className="h-5 w-5 md:h-4 md:w-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Controles de quantidade / total do item */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="h-9 w-9 md:h-8 md:w-8"
                            disabled={item.quantity <= 1}
                            aria-label="Diminuir quantidade"
                          >
                            <Minus className="h-4 w-4 md:h-3 md:w-3" />
                          </Button>

                          <span className="font-medium w-10 text-center tabular-nums">{item.quantity}</span>

                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="h-9 w-9 md:h-8 md:w-8"
                            aria-label="Aumentar quantidade"
                          >
                            <Plus className="h-4 w-4 md:h-3 md:w-3" />
                          </Button>
                        </div>

                        <p className="font-semibold text-right flex-1 min-w-[120px]">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Resumo sticky no rodapé (mobile friendly) */}
                <div
                  className="
                    sticky bottom-0 left-0
                    bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60
                    border-t border-border
                    p-4 md:p-6
                    space-y-4
                  "
                >
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal</span>
                      <span>{formatPrice(cartTotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Frete</span>
                      <span className="text-success">Grátis</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span className="text-primary">{formatPrice(cartTotal)}</span>
                    </div>
                  </div>

                  <Button
                    onClick={handleCreateOrder}
                    disabled={isCreatingOrder || isLoading}
                    className="btn-hero w-full"
                  >
                    {isCreatingOrder ? 'Processando...' : 'Finalizar Pedido'}
                  </Button>
                </div>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* POP-UP FORA DO SHEET */}
      <AlertDialog open={showCongrats} onOpenChange={setShowCongrats}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Pedido finalizado com sucesso!</AlertDialogTitle>
            <AlertDialogDescription>
              {lastOrderId ? (
                <>Seu número de pedido é <b>#{lastOrderId}</b>.</>
              ) : (
                'Seu pedido foi registrado.'
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowCongrats(false)}>
              Continuar comprando
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Link to="/orders" onClick={() => setShowCongrats(false)}>
                Ver resumo dos meus pedidos
              </Link>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
