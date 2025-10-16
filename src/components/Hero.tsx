import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ArrowRight } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function Hero() {
  return (
    <section className="relative w-full h-[500px] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent z-10" />
      <ImageWithFallback
        src="https://images.unsplash.com/photo-1757774636742-0a5dc7e5c07a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnYW1pbmclMjBmcHMlMjBzaG9vdGVyfGVufDF8fHx8MTc2MDI1MTk3Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
        alt="Gaming hero"
        className="absolute inset-0 w-full h-full object-cover"
      />
      
      <div className="relative z-20 container mx-auto px-4 h-full flex flex-col justify-center max-w-2xl">
        <Badge className="w-fit mb-4 bg-red-500">New Arrivals</Badge>
        <h1 className="mb-4">Premium VALORANT Items</h1>
        <p className="text-muted-foreground mb-8">
          Unlock exclusive gun skins, premium accounts, and VP points. 
          Elevate your game with the finest collection of VALORANT items.
        </p>
        <div className="flex gap-4">
          <Button size="lg" className="bg-red-500 hover:bg-red-600">
            Shop Now
            <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
          <Button size="lg" variant="outline">
            View Collection
          </Button>
        </div>
      </div>
    </section>
  );
}
