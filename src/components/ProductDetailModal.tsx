import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Star, ShoppingCart, Heart, Share2 } from 'lucide-react';
import { Product } from '../hooks/useProducts';
import { useCart } from '../hooks/useCart';
import { toast } from '../hooks/use-toast';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ProductDetailModal({ product, isOpen, onClose }: ProductDetailModalProps) {
  const { addToCart } = useCart();

  if (!product) return null;

  const handleAddToCart = () => {
    addToCart(product);
    onClose();
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const formatCategory = (category: string) => {
    const categories: { [key: string]: string } = {
      "men's clothing": "Masculino",
      "women's clothing": "Feminino", 
      "jewelery": "Joias",
      "electronics": "Eletrônicos"
    };
    return categories[category] || category;
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < Math.floor(rating)
            ? 'fill-warning text-warning'
            : 'fill-muted text-muted'
        }`}
      />
    ));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="sr-only">Detalhes do Produto</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Product Image */}
          <div className="space-y-4">
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted/30">
              <img
                src={product.image}
                alt={product.title}
                className="h-full w-full object-cover object-center hover:scale-105 transition-transform duration-500"
              />
              <Button
                variant="outline"
                size="icon"
                className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm border-0 shadow-soft hover:bg-white"
              >
                <Heart className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Additional product images placeholder */}
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 4 }, (_, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-lg bg-muted/50 border-2 border-transparent hover:border-primary/30 transition-colors cursor-pointer"
                >
                  <img
                    src={product.image}
                    alt={`${product.title} - ${i + 1}`}
                    className="h-full w-full object-cover rounded-lg opacity-60 hover:opacity-100 transition-opacity"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            <div className="space-y-3">
              <Badge variant="secondary" className="w-fit">
                {formatCategory(product.category)}
              </Badge>
              
              <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground leading-tight">
                {product.title}
              </h1>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  {renderStars(product.rating.rate)}
                </div>
                <span className="text-sm text-muted-foreground">
                  {product.rating.rate} ({product.rating.count} avaliações)
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-3xl font-bold text-primary">
                {formatPrice(product.price)}
              </div>
              <p className="text-sm text-success font-medium">
                ✓ Frete grátis para todo o Brasil
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Descrição</h3>
              <p className="text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Product Features */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Características</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2 text-sm">
                  <div className="h-2 w-2 rounded-full bg-success"></div>
                  <span>Alta qualidade</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="h-2 w-2 rounded-full bg-success"></div>
                  <span>Entrega rápida</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="h-2 w-2 rounded-full bg-success"></div>
                  <span>Garantia estendida</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="h-2 w-2 rounded-full bg-success"></div>
                  <span>Devolução grátis</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button
                onClick={handleAddToCart}
                className="flex-1 bg-gradient-to-r from-primary to-primary-glow hover:shadow-glow transition-all duration-300 hover:scale-105"
                size="lg"
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Adicionar ao Carrinho
              </Button>
              
              <Button
                variant="outline"
                size="lg"
                className="hover:bg-muted/50"
              >
                <Share2 className="mr-2 h-4 w-4" />
                Compartilhar
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}