from django.urls import path

from .views import (
    SellerDashboardView,
    SellerOrdersView,
    SellerOrderStatusView,
    SellerListingsView,
)

urlpatterns = [
    path(
        'dashboard/',
        SellerDashboardView.as_view(),
        name='seller-dashboard'
    ),
    path(
        'orders/',
        SellerOrdersView.as_view(),
        name='seller-orders'
    ),
    path(
        'orders/<int:pk>/status/',
        SellerOrderStatusView.as_view(),
        name='seller-order-status'
    ),
    path(
        'listings/',
        SellerListingsView.as_view(),
        name='seller-listings'
    ),
]