import { Star, ShoppingCart } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Product } from '../hooks/useProducts';
import { useCart } from '../hooks/useCart';

interface ProductCardProps {
  product: Product;
  onClick: () => void;
}

export function ProductCard({ product, onClick }: ProductCardProps) {
  const { addToCart } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const formatCategory = (category: string) => {
    const categories: Record<string, string> = {
      "men's clothing": "Masculino",
      "women's clothing": "Feminino",
      "jewelery": "Joias",
      "electronics": "Eletrônicos",
    };
    return categories[category] || category;
  };

  return (
    <Card 
      className="card-product group cursor-pointer h-full animate-fade-in-up"
      onClick={onClick}
    >
      <CardContent className="p-0">
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden bg-muted/30">
          <img
            src={product.image}
            alt={product.title}
            className="h-full w-full object-contain object-center transition-transform duration-500 group-hover:scale-105 p-4"
            loading="lazy"
          />
          
          {/* Category Badge */}
          <Badge 
            variant="secondary" 
            className="absolute top-2 left-2 text-xs bg-blue-200/20 text-blue-600/60 backdrop-blur-sm"
            >
            {formatCategory(product.category)}
          </Badge>
          
          {/* Quick Add Button */}
          <Button
            size="icon"
            className="absolute top-2 right-2 h-8 w-8 bg-background/80 backdrop-blur-sm hover:bg-primary hover:text-primary-foreground transition-all duration-300 opacity-0 group-hover:opacity-100 hover-scale"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {/* Rating */}
          <div className="flex items-center space-x-1">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 ${
                    i < Math.floor(product.rating.rate)
                      ? 'fill-warning text-warning'
                      : 'text-muted-foreground'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              ({product.rating.count})
            </span>
          </div>

          {/* Title */}
          <h3 className="font-medium text-sm line-clamp-2 group-hover:text-primary transition-colors">
            {product.title}
          </h3>

          {/* Price and Action */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-lg font-semibold text-primary">
                {formatPrice(product.price)}
              </p>
            </div>
            
            <Button
              size="sm"
              className="btn-hero text-xs px-3 opacity-0 group-hover:opacity-100 transition-all duration-300"
              onClick={handleAddToCart}
            >
              Adicionar
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}