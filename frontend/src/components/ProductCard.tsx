import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
}

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => void;
}

export const ProductCard = ({ product, onAdd }: ProductCardProps) => {
  return (
    <Card className="overflow-hidden hover:shadow-elegant transition-smooth cursor-pointer group">
      <div className="aspect-square bg-secondary/50 flex items-center justify-center text-6xl">
        {product.category === "Coffee" && "☕"}
        {product.category === "Pastries" && "🥐"}
        {product.category === "Snacks" && "🍪"}
        {product.category === "Beverages" && "🥤"}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg mb-1">{product.name}</h3>
        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-primary">
            ${product.price.toFixed(2)}
          </span>
          <Button
            size="icon"
            variant="default"
            onClick={() => onAdd(product)}
            className="rounded-full group-hover:scale-110 transition-smooth"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};
