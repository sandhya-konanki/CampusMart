from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = OrderItem
        fields = [
            'id',
            'listing',
            'title',
            'price',
            'quantity',
            'status',
        ]


class OrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id',
            'buyer',
            'total_amount',
            'payment_method',
            'meetup_point',
            'meetup_date',
            'meetup_time',
            'status',
            'created_at',
            'items',
        ]

        read_only_fields = [
            'buyer',
            'total_amount',
            'status',
            'created_at',
        ]