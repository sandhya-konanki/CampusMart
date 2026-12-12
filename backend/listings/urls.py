
from django.urls import path

from .views import (
    ListingListView,
    ListingDetailView,
    ListingCreateView,
    ListingUpdateView,
    ListingDeleteView,
    SpecialOffersView,
    CategoryListCreateView,
    FavoriteListView,
    FavoriteDeleteView,
    RecentlyViewedView,
)

urlpatterns = [
    path('categories/', CategoryListCreateView.as_view(), name='categories'),
    path('offers/', SpecialOffersView.as_view(), name='special-offers'),
    path('wishlist/', FavoriteListView.as_view(), name='wishlist'),
    path('wishlist/<int:listing_id>/', FavoriteDeleteView.as_view(), name='wishlist-delete'),
    path('recently-viewed/', RecentlyViewedView.as_view(), name='recently-viewed'),
    path('', ListingListView.as_view(), name='listing-list'),
    path('create/', ListingCreateView.as_view(), name='listing-create'),
    path('<int:pk>/update/', ListingUpdateView.as_view(), name='listing-update'),
    path('<int:pk>/delete/', ListingDeleteView.as_view(), name='listing-delete'),
    path('<int:pk>/', ListingDetailView.as_view(), name='listing-detail'),
]
