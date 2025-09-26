
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from '../hooks/use-toast';
import { useAuth } from '../hooks/useAuth';
import apiClient from '../lib/api';

export interface CartItem {
  id: number;
  title: string;
  price: number;
  image: string;
  quantity: number;
}

export interface Order {
  id: number;
  user_id: number;
  total: number;
  status: string;
  items_json: string;
  created_at: string;
  updated_at: string;
}

interface CartContextValue {
  cartItems: CartItem[];
  cartTotal: number;
  cartItemsCount: number;
  isLoading: boolean;
  addToCart: (product: { id: number; title: string; price: number; image: string }) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  createOrder: () => Promise<Order | undefined>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          const safe = parsed
            .filter((it: any) => it && typeof it.id === 'number')
            .map((it: any) => ({
              id: Number(it.id),
              title: typeof it.title === 'string' ? it.title : String(it.title ?? 'Produto'),
              price: Number.isFinite(Number(it.price)) ? Number(it.price) : 0,
              image: typeof it.image === 'string' ? it.image : '',
              quantity: Number.isFinite(Number(it.quantity)) && Number(it.quantity) > 0 ? Number(it.quantity) : 1,
            }));
          setCartItems(safe);
        } else {
          setCartItems([]);
        }
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product: { id: number; title: string; price: number; image: string }) => {
    if (!product || typeof product.id !== 'number') {
      toast({ title: "Produto inválido", description: "Não foi possível adicionar este item.", variant: "destructive" });
      return;
    }
    const safeProduct = {
      id: Number(product.id),
      title: typeof product.title === 'string' ? product.title : String(product.title ?? 'Produto'),
      price: Number.isFinite(Number(product.price)) ? Number(product.price) : 0,
      image: typeof product.image === 'string' ? product.image : '',
    };
    setCartItems(prev => {
      const existing = prev.find(it => it.id === safeProduct.id);
      if (existing) {
        toast({ title: "Produto atualizado!", description: `Quantidade de ${safeProduct.title} aumentada no carrinho.` });
        return prev.map(it => it.id === safeProduct.id ? { ...it, quantity: Math.min((it.quantity ?? 1) + 1, 999) } : it);
      }
      toast({ title: "Produto adicionado!", description: `${safeProduct.title} foi adicionado ao carrinho.` });
      return [...prev, { ...safeProduct, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
    toast({ title: "Produto removido", description: "Item removido do carrinho." });
  };

  const updateQuantity = (productId: number, quantity: number) => {
    const q = Math.max(0, Math.min(Number(quantity) || 0, 999));
    setCartItems(prev => prev.flatMap(item => {
      if (item.id !== productId) return [item];
      if (q === 0) return [];
      return [{ ...item, quantity: q }];
    }));
  };

  const clearCart = () => setCartItems([]);

  const createOrder = async (): Promise<Order | undefined> => {
    if (cartItems.length === 0) {
      toast({ title: "Carrinho vazio", description: "Adicione itens antes de finalizar.", variant: "destructive" });
      return;
    }
    if (!isAuthenticated) {
      toast({ title: "Faça login", description: "Você precisa estar logado para finalizar o pedido.", variant: "destructive" });
      return;
    }
    setIsLoading(true);
    try {
      const orderItems = cartItems.map(item => ({ id: item.id, title: item.title, price: item.price, qty: item.quantity }));
      const response = await apiClient.createOrder(orderItems);
      if (response.error) {
        toast({ title: "Erro ao criar pedido", description: response.error, variant: "destructive" });
        return;
      }
      if (response.data) {
        const order = response.data as any as Order;
        clearCart();
        toast({ title: "Pedido criado com sucesso!", description: `Seu pedido #${order.id} foi criado e está sendo processado.` });
        return order;
      }
    } catch (err) {
      console.error('Error creating order:', err);
      toast({ title: "Erro ao criar pedido", description: "Ocorreu um erro ao processar seu pedido. Tente novamente.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const cartTotal = cartItems.reduce((sum, item) => sum + (Number(item.price) || 0) * (item.quantity || 0), 0);
  const cartItemsCount = cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0);

  const value: CartContextValue = {
    cartItems, cartTotal, cartItemsCount, isLoading,
    addToCart, removeFromCart, updateQuantity, clearCart, createOrder,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
