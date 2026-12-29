module Api
  module V1
    class OrdersController < ApplicationController
      def index
        orders = Order.includes(order_items: :product).order(created_at: :desc)
        render json: orders.map { |order| serialize_order(order) }
      end

      def show
        render json: serialize_order(Order.includes(order_items: :product).find(params[:id]))
      end

      def update
        order = Order.find(params[:id])
        if order.status == "cancelled"
          return render json: { error: "Cancelled orders cannot be changed" }, status: :unprocessable_entity
        end

        if order.update(order_params)
          render json: serialize_order(order), status: :ok
        else
          render json: { errors: order.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def create
        order = Order.transaction do
          new_order = Order.new(status: "completed", subtotal: 0, tax: 0, total: 0)
          requested_items.each do |item|
            product = Product.active.find(item.fetch(:product_id))
            new_order.order_items.build(
              product: product,
              product_name: product.name,
              unit_price: product.price,
              quantity: item.fetch(:quantity)
            )
          end
          new_order.calculate_totals!
          new_order.save!
          new_order
        end

        render json: serialize_order(order), status: :created
      rescue ActiveRecord::RecordInvalid => error
        render json: { errors: error.record.errors.full_messages }, status: :unprocessable_entity
      rescue KeyError, ActiveRecord::RecordNotFound => error
        render json: { error: error.message }, status: :unprocessable_entity
      end

      private

      def order_params
        params.require(:order).permit(:status)
      end

      def requested_items
        items = params.require(:items)
        unless items.is_a?(Array) && items.any?
          raise ActionController::BadRequest, "items must contain at least one item"
        end

        items.map do |item|
          item_params = if item.is_a?(ActionController::Parameters)
            item
          elsif item.is_a?(Hash)
            ActionController::Parameters.new(item)
          else
            raise ActionController::BadRequest, "each item must be an object"
          end

          item_params.permit(:product_id, :quantity).to_h.symbolize_keys
        end
      end

      def serialize_order(order)
        {
          id: order.id,
          status: order.status,
          subtotal: order.subtotal.to_f,
          tax: order.tax.to_f,
          total: order.total.to_f,
          created_at: order.created_at,
          items: order.order_items.map do |item|
            {
              product_id: item.product_id.to_s,
              name: item.product_name,
              unit_price: item.unit_price.to_f,
              quantity: item.quantity,
              line_total: (item.unit_price * item.quantity).to_f
            }
          end
        }
      end
    end
  end
end
