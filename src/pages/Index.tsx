import { useState } from 'react';
import { Header } from '../components/Header';
import { ProductGrid } from '../components/ProductGrid';
import { CartSheet } from '../components/CartSheet';
import { CategoryFilter } from '../components/CategoryFilter';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { useProducts } from '../hooks/useProducts';
import { Product } from '../hooks/useProducts';
import heroImage from '../assets/hero-banner.jpg';
import cartIllustration from '../assets/cart-illustration.jpg';

const Index = () => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  
  const {
    products,
    loading,
    error,
    categories,
    selectedCategory,
    setSelectedCategory,
    retry,
  } = useProducts();

  // Filter products based on search query
  const filteredProducts = products.filter(product =>
    product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-soft">
      <Header
        onCartClick={() => setIsCartOpen(true)}
        onSearchChange={setSearchQuery}
        searchQuery={searchQuery}
      />

      <main className="container mx-auto px-4 py-8 max-w-screen-2xl space-y-8">
        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-3xl bg-hero p-8 md:p-16 text-center">
          {/* Background Image */}
          <div className="absolute inset-0 opacity-20">
            <img
              src={heroImage}
              alt="Hero Background"
              className="h-full w-full object-cover"
            />
          </div>
          
          {/* Content */}
          <div className="relative z-10 space-y-6">
            <div className="space-y-4 animate-fade-in-up">
              <h1 className="text-4xl md:text-6xl font-display font-bold text-white drop-shadow-lg">
                Rial Store
              </h1>
              <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto drop-shadow">
                Descubra produtos incríveis com design moderno e experiência de compra elegante
              </p>
            </div>
            
            <div className="flex flex-wrap justify-center gap-4 animate-fade-in-up delay-200">
            <div className="bg-white/20 backdrop-blur-sm border border-white/20 rounded-2xl p-6 text-center">
            <div className="text-3xl font-bold text-white">500+</div>
                <div className="text-sm  text-green-600/80">Produtos</div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm border border-white/20 rounded-2xl p-6 text-center">
                <div className="text-3xl font-bold text-white">4.8★</div>
                <div className="text-sm text-green-600/80">Avaliação</div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm border border-white/20 rounded-2xl p-6 text-center">
                <div className="text-3xl font-bold text-white">Frete</div>
                <div className="text-sm  text-green-600/80">Grátis</div>
              </div>
            </div>
          </div>
        </section>

        {/* Category Filter */}
        {categories.length > 0 && (
          <section className="animate-fade-in-up delay-300">
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />
          </section>
        )}

        {/* Search Results Info */}
        {searchQuery && (
          <section className="animate-fade-in-up delay-400">
            <div className="card-elegant p-4">
              <p className="text-center text-muted-foreground">
                {filteredProducts.length > 0 
                  ? `Encontrados ${filteredProducts.length} produtos para "${searchQuery}"`
                  : `Nenhum produto encontrado para "${searchQuery}"`
                }
              </p>
            </div>
          </section>
        )}

        {/* Product Grid */}
        <section className="animate-fade-in-up delay-500">
          <ProductGrid
            products={filteredProducts}
            loading={loading}
            error={error}
            onProductClick={handleProductClick}
            onRetry={retry}
          />
        </section>
      </main>

      {/* Cart Sheet */}
      <CartSheet isOpen={isCartOpen} onOpenChange={setIsCartOpen}>
        <div />
      </CartSheet>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setSelectedProduct(null);
        }}
      />

      {/* Footer */}
      <footer className="bg-muted/30 border-t border-border/40 mt-16">
        <div className="container mx-auto px-4 py-12 max-w-screen-2xl">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-hero">
                  <div className="h-4 w-4 rounded-sm bg-white/90" />
                </div>
                <h3 className="text-lg font-display font-semibold text-gradient">
                  Rial Store
                </h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Sua experiência de compras online mais elegante e moderna.
              </p>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold">Produtos</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Masculino</li>
                <li>Feminino</li>
                <li>Eletrônicos</li>
                <li>Joias</li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold">Suporte</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Central de Ajuda</li>
                <li>Frete Grátis</li>
                <li>Devoluções</li>
                <li>Contato</li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold">Empresa</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Sobre Nós</li>
                <li>Carreiras</li>
                <li>Blog</li>
                <li>Parceiros</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border/40 mt-8 pt-8 text-center">
            <p className="text-sm text-muted-foreground">
              © 2025 Rial Store. Pós em Dev Full Stack. MVP PUC-RIO
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
