module Api
  module V1
    class ProductsController < ApplicationController
      def index
        products = Product.includes(:category).order(:id)
        products = products.active unless params[:include_inactive] == "true"
        products = products.joins(:category).where(categories: { name: params[:category] }) if params[:category].present?
        if params[:search].present?
          term = "%#{ActiveRecord::Base.sanitize_sql_like(params[:search].strip)}%"
          products = products.joins(:category).where("products.name LIKE :term OR categories.name LIKE :term", term: term)
        end

        total_count = products.count
        requested_page, per_page = pagination_params
        total_pages = (total_count.to_f / per_page).ceil
        page = total_pages.positive? ? [requested_page, total_pages].min : 1

        render json: {
          products: products.offset((page - 1) * per_page).limit(per_page).map { |product| serialize_product(product) },
          pagination: {
            page: page,
            per_page: per_page,
            total_count: total_count,
            total_pages: total_pages
          }
        }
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

      def pagination_params
        page = Integer(params[:page] || 1)
        per_page = Integer(params[:per_page] || 10)
        unless page.positive? && per_page.between?(1, 100)
          raise ActionController::BadRequest, "page must be positive and per_page must be between 1 and 100"
        end

        [page, per_page]
      rescue ArgumentError, TypeError
        raise ActionController::BadRequest, "page and per_page must be integers"
      end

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
