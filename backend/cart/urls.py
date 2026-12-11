
from django.urls import path

from .views import (
    CartDetailView,
    CartItemCreateView,
    CartItemUpdateView,
    CartItemDeleteView,
)

urlpatterns = [
    path('', CartDetailView.as_view(), name='cart-detail'),
    path('add/', CartItemCreateView.as_view(), name='cart-add'),
    path(
        'items/<int:pk>/update/',
        CartItemUpdateView.as_view(),
        name='cart-item-update'
    ),
    path(
        'items/<int:pk>/delete/',
        CartItemDeleteView.as_view(),
        name='cart-item-delete'
    ),
]
