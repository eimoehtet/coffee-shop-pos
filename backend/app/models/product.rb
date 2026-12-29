class Product < ApplicationRecord
  belongs_to :category
  has_many :order_items, dependent: :restrict_with_exception

  validates :name, presence: true
  validates :name, uniqueness: true
  validates :price, numericality: { greater_than_or_equal_to: 0 }

  scope :active, -> { where(active: true) }
end
