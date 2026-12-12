from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status, serializers
from django.shortcuts import get_object_or_404

from listings.serializers import ListingSerializer
from .permissions import IsSeller
from listings.models import Listing
from orders.models import Order, OrderItem
from orders.serializers import OrderSerializer, OrderItemSerializer
from notifications.models import Notification


# Seller ki tana products items matrame return chesthundi.
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status, serializers
from django.shortcuts import get_object_or_404

from listings.serializers import ListingSerializer
from .permissions import IsSeller
from listings.models import Listing
from orders.models import Order, OrderItem
from orders.serializers import OrderSerializer, OrderItemSerializer


# Seller ki tana products items matrame return chesthundi.
class SellerOrderSerializer(OrderSerializer):

    buyer_name = serializers.CharField(
        source='buyer.username',
        read_only=True
    )

    items = serializers.SerializerMethodField()

    class Meta(OrderSerializer.Meta):
        fields = OrderSerializer.Meta.fields + ['buyer_name']

    def get_items(self, obj):
        seller = self.context['request'].user

        seller_items = obj.items.filter(
            listing__seller=seller
        )

        return OrderItemSerializer(
            seller_items,
            many=True
        ).data
# 1. Seller Listings
class SellerListingsView(APIView):

    permission_classes = [IsAuthenticated, IsSeller]

    def get(self, request):

        listings = Listing.objects.filter(
            seller=request.user
        ).order_by('-id')

        serializer = ListingSerializer(listings, many=True)

        return Response(serializer.data)


# 2. Seller Dashboard
class SellerDashboardView(APIView):

    permission_classes = [IsAuthenticated, IsSeller]

    def get(self, request):

        listings = Listing.objects.filter(
            seller=request.user
        )

        seller_items = OrderItem.objects.filter(
            listing__seller=request.user
        )

        orders = Order.objects.filter(
            items__listing__seller=request.user
        ).distinct()

        return Response({

            'total_listings': listings.count(),

            'available_listings': listings.filter(
                availability='Available'
            ).count(),

            'sold_listings': listings.filter(
                availability='Sold'
            ).count(),

            'total_orders': orders.count(),

            # Item-level status counts
            'pending_orders': seller_items.filter(
                status='placed'
            ).count(),

            'confirmed_orders': seller_items.filter(
                status='shipped'
            ).count(),

            'completed_orders': seller_items.filter(
                status='delivered'
            ).count(),

            'cancelled_orders': seller_items.filter(
                status='cancelled'
            ).count(),

        })


# 3. Seller Orders
class SellerOrdersView(APIView):

    permission_classes = [IsAuthenticated, IsSeller]

    def get(self, request):

        orders = Order.objects.filter(
            items__listing__seller=request.user
        ).distinct().order_by('-created_at')

        serializer = SellerOrderSerializer(
            orders,
            many=True,
            context={'request': request}
        )

        return Response(serializer.data)


# 4. Update Individual Order Item Status
class SellerOrderStatusView(APIView):

    permission_classes = [IsAuthenticated, IsSeller]

    def patch(self, request, pk):

        # pk is now OrderItem ID, not Order ID.
        order_item = get_object_or_404(
            OrderItem.objects.filter(
                listing__seller=request.user
            ),
            pk=pk
        )

        requested_status = request.data.get('status')

        # Backward compatibility with existing frontend values.
        status_mapping = {
            'Confirmed': 'shipped',
            'Completed': 'delivered',
            'Cancelled': 'cancelled',
            'shipped': 'shipped',
            'delivered': 'delivered',
            'cancelled': 'cancelled',
        }

        new_status = status_mapping.get(requested_status)

        if not new_status:
            return Response(
                {'error': 'Invalid order item status'},
                status=status.HTTP_400_BAD_REQUEST
            )

        current_status = order_item.status

        # Only allow forward progression.
        allowed_transitions = {
            'placed': ['shipped', 'cancelled'],
            'shipped': ['delivered'],
            'delivered': [],
            'cancelled': [],
        }

        if new_status not in allowed_transitions.get(
            current_status, []
        ):
            return Response(
                {
                    'error': (
                        f'Cannot change status from '
                        f'{current_status} to {new_status}'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        order_item.status = new_status
        order_item.save(update_fields=['status'])
        Notification.objects.create(
            user=order_item.order.buyer,
            title='Order status updated',
            message=(
                f'{order_item.title} in order #{order_item.order_id} '
                f'is now {new_status}.'
            ),
            link=f'/orders/{order_item.order_id}'
        )

        # Recalculate overall order status from all its items.
        all_statuses = list(
            order_item.order.items.values_list(
                'status',
                flat=True
            )
        )

        active_statuses = [
            item_status
            for item_status in all_statuses
            if item_status != 'cancelled'
        ]

        if not active_statuses:
            overall_status = 'Cancelled'

        elif 'placed' in active_statuses:
            overall_status = 'Pending'

        elif 'shipped' in active_statuses:
            overall_status = 'Confirmed'

        else:
            overall_status = 'Completed'

        order = order_item.order
        order.status = overall_status
        order.save(update_fields=['status'])

        serializer = SellerOrderSerializer(
            order,
            context={'request': request}
        )

        return Response(serializer.data)
# 1. Seller Listings
class SellerListingsView(APIView):

    permission_classes = [IsAuthenticated, IsSeller]

    def get(self, request):

        listings = Listing.objects.filter(
            seller=request.user
        ).order_by('-id')

        serializer = ListingSerializer(listings, many=True)

        return Response(serializer.data)


# 2. Seller Dashboard
class SellerDashboardView(APIView):

    permission_classes = [IsAuthenticated, IsSeller]

    def get(self, request):

        listings = Listing.objects.filter(
            seller=request.user
        )

        seller_items = OrderItem.objects.filter(
            listing__seller=request.user
        )

        orders = Order.objects.filter(
            items__listing__seller=request.user
        ).distinct()

        return Response({

            'total_listings': listings.count(),

            'available_listings': listings.filter(
                availability='Available'
            ).count(),

            'sold_listings': listings.filter(
                availability='Sold'
            ).count(),

            'total_orders': orders.count(),

            # Item-level status counts
            'pending_orders': seller_items.filter(
                status='placed'
            ).count(),

            'confirmed_orders': seller_items.filter(
                status='shipped'
            ).count(),

            'completed_orders': seller_items.filter(
                status='delivered'
            ).count(),

            'cancelled_orders': seller_items.filter(
                status='cancelled'
            ).count(),

        })


# 3. Seller Orders
class SellerOrdersView(APIView):

    permission_classes = [IsAuthenticated, IsSeller]

    def get(self, request):

        orders = Order.objects.filter(
            items__listing__seller=request.user
        ).distinct().order_by('-created_at')

        serializer = SellerOrderSerializer(
            orders,
            many=True,
            context={'request': request}
        )

        return Response(serializer.data)


# 4. Update Individual Order Item Status
class SellerOrderStatusView(APIView):

    permission_classes = [IsAuthenticated, IsSeller]

    def patch(self, request, pk):

        # pk is now OrderItem ID, not Order ID.
        order_item = get_object_or_404(
            OrderItem.objects.filter(
                listing__seller=request.user
            ),
            pk=pk
        )

        requested_status = request.data.get('status')

        # Backward compatibility with existing frontend values.
        status_mapping = {
            'Confirmed': 'shipped',
            'Completed': 'delivered',
            'Cancelled': 'cancelled',
            'shipped': 'shipped',
            'delivered': 'delivered',
            'cancelled': 'cancelled',
        }

        new_status = status_mapping.get(requested_status)

        if not new_status:
            return Response(
                {'error': 'Invalid order item status'},
                status=status.HTTP_400_BAD_REQUEST
            )

        current_status = order_item.status

        # Only allow forward progression.
        allowed_transitions = {
            'placed': ['shipped', 'cancelled'],
            'shipped': ['delivered'],
            'delivered': [],
            'cancelled': [],
        }

        if new_status not in allowed_transitions.get(
            current_status, []
        ):
            return Response(
                {
                    'error': (
                        f'Cannot change status from '
                        f'{current_status} to {new_status}'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        order_item.status = new_status
        order_item.save(update_fields=['status'])
        Notification.objects.create(
            user=order_item.order.buyer,
            title='Order status updated',
            message=(
                f'{order_item.title} in order #{order_item.order_id} '
                f'is now {new_status}.'
            ),
            link=f'/orders/{order_item.order_id}'
        )

        # Recalculate overall order status from all its items.
        all_statuses = list(
            order_item.order.items.values_list(
                'status',
                flat=True
            )
        )

        active_statuses = [
            item_status
            for item_status in all_statuses
            if item_status != 'cancelled'
        ]

        if not active_statuses:
            overall_status = 'Cancelled'

        elif 'placed' in active_statuses:
            overall_status = 'Pending'

        elif 'shipped' in active_statuses:
            overall_status = 'Confirmed'

        else:
            overall_status = 'Completed'

        order = order_item.order
        order.status = overall_status
        order.save(update_fields=['status'])

        serializer = SellerOrderSerializer(
            order,
            context={'request': request}
        )

        return Response(serializer.data)