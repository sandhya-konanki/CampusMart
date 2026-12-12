
from django.urls import path

from .views import (
    CheckoutView,
    MyOrdersView,
    OrderDetailView,
    OrderCancelView,
)

urlpatterns = [
    path('checkout/', CheckoutView.as_view(), name='checkout'),
    path('my-orders/', MyOrdersView.as_view(), name='my-orders'),
    path('<int:pk>/cancel/', OrderCancelView.as_view(), name='order-cancel'),
    path('<int:pk>/', OrderDetailView.as_view(), name='order-detail'),
]
