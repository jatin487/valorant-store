import { ProductCard, type Product } from './ProductCard';
import { Button } from './ui/button';
import { ChevronRight } from 'lucide-react';

interface ProductSectionProps {
  id: string;
  title: string;
  description: string;
  products: Product[];
  onAddToCart: (product: Product) => void;
}

export function ProductSection({ id, title, description, products, onAddToCart }: ProductSectionProps) {
  return (
    <section id={id} className="py-16">
      <div className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="mb-2">{title}</h2>
            <p className="text-muted-foreground">{description}</p>
          </div>
          <Button variant="ghost" className="hidden md:flex">
            View All
            <ChevronRight className="ml-1 w-4 h-4" />
          </Button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard 
              key={product.id} 
              product={product} 
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
