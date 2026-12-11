
from decimal import Decimal

from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Order, OrderItem
from .serializers import OrderSerializer

from cart.models import Cart


# 1. Checkout - Create an order from the user's cart
class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        payment_method = request.data.get('payment_method')
        meetup_point = request.data.get('meetup_point')
        address = request.data.get('address', '')

        if payment_method not in ['Cash', 'UPI']:
            return Response(
                {'error': 'Select Cash or UPI payment'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not meetup_point:
            return Response(
                {'error': 'Meetup point is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart = get_object_or_404(Cart, user=request.user)
        cart_items = cart.items.select_related('listing')

        if not cart_items.exists():
            return Response(
                {'error': 'Your cart is empty'},
                status=status.HTTP_400_BAD_REQUEST
            )

        total_amount = Decimal('0.00')

        for item in cart_items:
            listing = item.listing

            if listing.availability != 'Available':
                return Response(
                    {
                        'error': (
                            f'{listing.title} is no longer available'
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Prevent users from purchasing their own listings
            if listing.seller == request.user:
                return Response(
                    {
                        'error': (
                            f'You cannot purchase your own listing: '
                            f'{listing.title}'
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            total_amount += listing.price * item.quantity

        order = Order.objects.create(
            buyer=request.user,
            total_amount=total_amount,
            payment_method=payment_method,
            meetup_point=meetup_point,
            address=address
        )

        for item in cart_items:
            OrderItem.objects.create(
                order=order,
                listing=item.listing,
                title=item.listing.title,
                price=item.listing.price,
                quantity=item.quantity
            )

        cart_items.delete()

        return Response(
            OrderSerializer(order).data,
            status=status.HTTP_201_CREATED
        )


# 2. View the logged-in user's orders
class MyOrdersView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(
            buyer=self.request.user
        ).order_by('-created_at')


# 3. View one order
class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(
            buyer=self.request.user
        )
