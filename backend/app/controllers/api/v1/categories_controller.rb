module Api
  module V1
    class CategoriesController < ApplicationController
      def index
        render json: Category.order(:name).map { |category| serialize_category(category) }
      end

      def show
        render json: serialize_category(Category.find(params[:id]))
      end

      def create
        category = Category.new(category_params)
        if category.save
          render json: serialize_category(category), status: :created
        else
          render json: { errors: category.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        category = Category.find(params[:id])
        if category.update(category_params)
          render json: serialize_category(category)
        else
          render json: { errors: category.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        Category.find(params[:id]).destroy!
        head :no_content
      rescue ActiveRecord::DeleteRestrictionError
        render json: { error: "Category still has products" }, status: :unprocessable_entity
      end

      private

      def category_params
        params.require(:category).permit(:name)
      end

      def serialize_category(category)
        {
          id: category.id,
          name: category.name,
          active_products_count: category.products.active.count
        }
      end
    end
  end
end
