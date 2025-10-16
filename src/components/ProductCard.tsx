import { ShoppingCart, Star } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  rarity: 'Premium' | 'Deluxe' | 'Exclusive' | 'Ultra';
  category: 'skin' | 'id' | 'vp';
  description?: string;
}

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

const rarityColors = {
  Premium: 'bg-blue-500',
  Deluxe: 'bg-purple-500',
  Exclusive: 'bg-yellow-500',
  Ultra: 'bg-red-500',
};

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <Card className="group overflow-hidden border-border/50 bg-card hover:border-red-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-red-500/10">
      <div className="relative aspect-video overflow-hidden bg-secondary">
        <ImageWithFallback
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <Badge className={`absolute top-2 right-2 ${rarityColors[product.rarity]}`}>
          {product.rarity}
        </Badge>
      </div>
      
      <div className="p-4 space-y-3">
        <div>
          <h3 className="line-clamp-1">{product.name}</h3>
          {product.description && (
            <p className="text-muted-foreground line-clamp-2 mt-1">{product.description}</p>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span className="bg-gradient-to-r from-red-500 to-red-600 bg-clip-text text-transparent">${product.price}</span>
          </div>
          
          <Button 
            size="sm" 
            className="bg-red-500 hover:bg-red-600"
            onClick={() => onAddToCart(product)}
          >
            <ShoppingCart className="w-4 h-4 mr-1" />
            Add
          </Button>
        </div>
      </div>
    </Card>
  );
}
