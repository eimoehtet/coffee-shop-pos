module Api
  module V1
    class ProductsController < ApplicationController
      def index
        products = Product.includes(:category).order(:id)
        products = products.active unless params[:include_inactive] == "true"
        products = products.joins(:category).where(categories: { name: params[:category] }) if params[:category].present?

        render json: products.map { |product| serialize_product(product) }
      end

      def show
        render json: serialize_product(Product.includes(:category).find(params[:id]))
      end

      def create
        product = Product.new(product_params)
        if product.save
          render json: serialize_product(product), status: :created
        else
          render json: { errors: product.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        product = Product.includes(:category).find(params[:id])
        if product.update(product_params)
          product.reload
          render json: serialize_product(product), status: :ok
        else
          render json: { errors: product.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        product = Product.find(params[:id])
        product.update!(active: false)
        head :no_content
      end

      private

      def product_params
        params.require(:product).permit(:name, :price, :category_id, :active)
      end

      def serialize_product(product)
        {
          id: product.id.to_s,
          name: product.name,
          price: product.price.to_f,
          category: product.category.name,
          category_id: product.category_id,
          active: product.active
        }
      end
    end
  end
end
