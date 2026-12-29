import type { Product } from "@/components/ProductCard";

export const products: Product[] = [
  // Coffee
  { id: "1", name: "Espresso", price: 2.5, category: "Coffee" },
  { id: "2", name: "Cappuccino", price: 3.5, category: "Coffee" },
  { id: "3", name: "Latte", price: 4.0, category: "Coffee" },
  { id: "4", name: "Americano", price: 2.75, category: "Coffee" },
  { id: "5", name: "Mocha", price: 4.5, category: "Coffee" },
  { id: "6", name: "Flat White", price: 3.75, category: "Coffee" },
  
  // Pastries
  { id: "7", name: "Croissant", price: 3.0, category: "Pastries" },
  { id: "8", name: "Chocolate Muffin", price: 3.25, category: "Pastries" },
  { id: "9", name: "Blueberry Scone", price: 2.75, category: "Pastries" },
  { id: "10", name: "Cinnamon Roll", price: 3.5, category: "Pastries" },
  { id: "11", name: "Almond Croissant", price: 3.75, category: "Pastries" },
  
  // Snacks
  { id: "12", name: "Chocolate Chip Cookie", price: 2.0, category: "Snacks" },
  { id: "13", name: "Brownie", price: 2.5, category: "Snacks" },
  { id: "14", name: "Granola Bar", price: 2.25, category: "Snacks" },
  { id: "15", name: "Fruit Cup", price: 3.5, category: "Snacks" },
  
  // Beverages
  { id: "16", name: "Orange Juice", price: 3.0, category: "Beverages" },
  { id: "17", name: "Iced Tea", price: 2.5, category: "Beverages" },
  { id: "18", name: "Smoothie", price: 5.0, category: "Beverages" },
  { id: "19", name: "Bottled Water", price: 1.5, category: "Beverages" },
];

export const categories = ["All", "Coffee", "Pastries", "Snacks", "Beverages"];
