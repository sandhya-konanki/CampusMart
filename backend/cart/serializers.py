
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
    items = serializers.SerializerMethodField()
    restricted_items_removed = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = [
            'id',
            'user',
            'created_at',
            'items',
            'restricted_items_removed',
        ]
        read_only_fields = ['user', 'created_at']

    def get_items(self, obj):
        items = obj.items.select_related('listing')
        return CartItemSerializer(
            items,
            many=True,
            context=self.context
        ).data

    def get_restricted_items_removed(self, obj):
        return getattr(obj, 'restricted_items_removed', 0)
