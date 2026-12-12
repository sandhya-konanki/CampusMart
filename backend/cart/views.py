
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404

from listings.models import Listing
from .models import Cart, CartItem
from .serializers import CartSerializer, CartItemSerializer


# 1. View the logged-in user's cart
class CartDetailView(generics.RetrieveAPIView):
    serializer_class = CartSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        cart, created = Cart.objects.get_or_create(
            user=self.request.user
        )
        cart.restricted_items_removed = 0
        if not self.request.user.can_access_senior_deals:
            restricted_items = cart.items.filter(
                listing__isSeniorDeal=True
            )
            cart.restricted_items_removed = restricted_items.count()
            restricted_items.delete()
        return cart



# 2. Add a listing to the cart
class CartItemCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        listing_id = request.data.get('listing_id')
        quantity = request.data.get('quantity', 1)

        if not listing_id:
            return Response(
                {'error': 'listing_id is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            quantity = int(quantity)
            if quantity < 1:
                raise ValueError
        except (TypeError, ValueError):
            return Response(
                {'error': 'Quantity must be at least 1'},
                status=status.HTTP_400_BAD_REQUEST
            )

        listing = get_object_or_404(
            Listing,
            id=listing_id,
            availability='Available'
        )

        if (
            listing.isSeniorDeal
            and not request.user.can_access_senior_deals
        ):
            return Response(
                {
                    'error': (
                        'Senior Deals are available only to '
                        '3rd and 4th year students.'
                    )
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # Prevent users from adding their own listings
        if listing.seller_id == request.user.id:
            return Response(
                {'error': 'You cannot add your own listing to the cart.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            listing=listing,
            defaults={'quantity': quantity}
        )

        if not created:
            cart_item.quantity += quantity
            cart_item.save()

        return Response(
            CartItemSerializer(cart_item).data,
            status=status.HTTP_201_CREATED
        )



# 3. Update cart item quantity
class CartItemUpdateView(generics.UpdateAPIView):
    serializer_class = CartItemSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['patch', 'put', 'head', 'options']

    def get_queryset(self):
        queryset = CartItem.objects.filter(
            cart__user=self.request.user
        )
        if not self.request.user.can_access_senior_deals:
            queryset = queryset.exclude(
                listing__isSeniorDeal=True
            )
        return queryset


# 4. Remove an item from the cart
class CartItemDeleteView(generics.DestroyAPIView):
    serializer_class = CartItemSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CartItem.objects.filter(
            cart__user=self.request.user
        )
