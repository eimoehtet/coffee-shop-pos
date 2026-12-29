products = [
  ["Espresso", 2.50, "Coffee"], ["Cappuccino", 3.50, "Coffee"],
  ["Latte", 4.00, "Coffee"], ["Americano", 2.75, "Coffee"],
  ["Mocha", 4.50, "Coffee"], ["Flat White", 3.75, "Coffee"],
  ["Croissant", 3.00, "Pastries"], ["Chocolate Muffin", 3.25, "Pastries"],
  ["Blueberry Scone", 2.75, "Pastries"], ["Cinnamon Roll", 3.50, "Pastries"],
  ["Almond Croissant", 3.75, "Pastries"], ["Chocolate Chip Cookie", 2.00, "Snacks"],
  ["Brownie", 2.50, "Snacks"], ["Granola Bar", 2.25, "Snacks"],
  ["Fruit Cup", 3.50, "Snacks"], ["Orange Juice", 3.00, "Beverages"],
  ["Iced Tea", 2.50, "Beverages"], ["Smoothie", 5.00, "Beverages"],
  ["Bottled Water", 1.50, "Beverages"]
]

products.each do |name, price, category|
  category_record = Category.find_or_create_by!(name: category)
  Product.find_or_initialize_by(name: name).update!(price: price, category: category_record, active: true)
end
