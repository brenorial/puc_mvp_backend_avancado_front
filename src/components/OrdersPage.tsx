import { useState } from 'react';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { OrderHistory } from './OrderHistory';
import { ArrowLeft } from 'lucide-react';

interface OrdersPageProps {
  onBack: () => void;
}

export function OrdersPage({ onBack }: OrdersPageProps) {
  return (
    <div className="min-h-screen bg-soft">
      <div className="container mx-auto px-4 py-8 max-w-screen-2xl">
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </div>

        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="grid w-full grid-cols-1 max-w-md">
            <TabsTrigger value="orders">Meus Pedidos</TabsTrigger>
          </TabsList>
          
          <TabsContent value="orders" className="space-y-6">
            <OrderHistory />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}