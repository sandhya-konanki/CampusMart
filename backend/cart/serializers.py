
from rest_framework import serializers
from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    listing_title = serializers.CharField(
        source='listing.title',
        read_only=True
    )

    listing_price = serializers.DecimalField(
        source='listing.price',
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    quantity = serializers.IntegerField(min_value=1)

    class Meta:
        model = CartItem
        fields = [
            'id',
            'listing',
            'listing_title',
            'listing_price',
            'quantity',
        ]


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)

    class Meta:
        model = Cart
        fields = ['id', 'user', 'created_at', 'items']
        read_only_fields = ['user', 'created_at']
