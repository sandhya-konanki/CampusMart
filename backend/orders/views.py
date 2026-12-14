
from decimal import Decimal

from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils.dateparse import parse_date, parse_time

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Order, OrderItem
from .serializers import OrderSerializer

from cart.models import Cart
from notifications.models import Notification


# 1. Checkout - Create an order from the user's cart
class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        payment_method = request.data.get('payment_method')
        meetup_point = request.data.get('meetup_point')
        meetup_date_value = request.data.get('meetup_date')
        meetup_time_value = request.data.get('meetup_time')

        if payment_method not in ['Cash', 'UPI']:
            return Response(
                {'error': 'Select Cash or UPI payment'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not isinstance(meetup_point, str) or not meetup_point.strip():
            return Response(
                {'error': 'Meetup point is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(meetup_point.strip()) > 200:
            return Response(
                {'error': 'Meetup point cannot exceed 200 characters'},
                status=status.HTTP_400_BAD_REQUEST
            )

        meetup_date = (
            parse_date(meetup_date_value)
            if isinstance(meetup_date_value, str)
            else None
        )
        if not meetup_date:
            return Response(
                {'error': 'A valid meetup date is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        meetup_time = (
            parse_time(meetup_time_value)
            if isinstance(meetup_time_value, str)
            else None
        )
        if not meetup_time:
            return Response(
                {'error': 'A valid meetup time is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart = get_object_or_404(Cart, user=request.user)
        cart_items = cart.items.select_related('listing')

        if not cart_items.exists():
            return Response(
                {'error': 'Your cart is empty'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if (
            not request.user.can_access_senior_deals
            and cart_items.filter(listing__isSeniorDeal=True).exists()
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
            meetup_point=meetup_point.strip(),
            meetup_date=meetup_date,
            meetup_time=meetup_time
        )

        for item in cart_items:
            OrderItem.objects.create(
                order=order,
                listing=item.listing,
                title=item.listing.title,
                price=item.listing.price,
                quantity=item.quantity
            )

        Notification.objects.create(
            user=request.user,
            title='Order placed',
            message=(
                f'Your order #{order.id} was placed successfully and is '
                'waiting for seller confirmation.'
            ),
            link=f'/orders/{order.id}'
        )
        seller_ids = {
            item.listing.seller_id
            for item in cart_items
        }
        Notification.objects.bulk_create([
            Notification(
                user_id=seller_id,
                title='New order received',
                message=f'You received a new order (#{order.id}).',
                link='/seller/orders'
            )
            for seller_id in seller_ids
        ])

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


class OrderCancelView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, pk):
        order = get_object_or_404(
            Order.objects.select_for_update().filter(buyer=request.user),
            pk=pk
        )

        if order.status != 'Pending':
            return Response(
                {'error': 'Only pending orders can be cancelled.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        order.items.update(status='cancelled')
        order.status = 'Cancelled'
        order.save(update_fields=['status'])
        Notification.objects.bulk_create([
            Notification(
                user_id=seller_id,
                title='Order cancelled',
                message=f'Order #{order.id} was cancelled by the buyer.',
                link='/seller/orders'
            )
            for seller_id in order.items.values_list(
                'listing__seller_id',
                flat=True
            ).distinct()
            if seller_id is not None
        ])

        return Response(OrderSerializer(order).data)
