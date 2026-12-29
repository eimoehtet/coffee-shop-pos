class Order < ApplicationRecord
  TAX_RATE = BigDecimal("0.10")

  has_many :order_items, dependent: :destroy
  has_many :products, through: :order_items

  validates :status, inclusion: { in: %w[completed cancelled] }
  validates :subtotal, :tax, :total, numericality: { greater_than_or_equal_to: 0 }

  def calculate_totals!
    self.subtotal = order_items.sum { |item| item.unit_price * item.quantity }
    self.tax = (subtotal * TAX_RATE).round(2)
    self.total = subtotal + tax
  end
end
