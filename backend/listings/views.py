
from rest_framework import generics, filters, status
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone

from .models import Category, Favorite, Listing, RecentlyViewed
from .serializers import CategorySerializer, ListingSerializer
from .filters import ListingFilter
from .permissions import IsSellerOwnerOrReadOnly
from seller.permissions import IsSeller


def visible_listings_for(user):
    queryset = Listing.objects.all()

    if not user.is_authenticated:
        return queryset.filter(isSeniorDeal=False)

    if user.can_access_senior_deals:
        return queryset

    return queryset.filter(
        Q(isSeniorDeal=False) | Q(seller=user)
    )


# 1. Get all listings with search, filtering and sorting
class ListingListView(generics.ListAPIView):
    serializer_class = ListingSerializer

    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    filterset_class = ListingFilter
    search_fields = ['title', 'hostel']
    ordering_fields = ['price']

    def get_queryset(self):
        return visible_listings_for(self.request.user).order_by(
            '-created_at',
            '-id'
        )


class SpecialOffersView(generics.ListAPIView):
    serializer_class = ListingSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        return visible_listings_for(self.request.user).filter(
            isSpecialOffer=True,
            availability='Available'
        ).order_by('-created_at', '-id')


class CategoryListCreateView(APIView):

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAuthenticated(), IsSeller()]
        return [AllowAny()]

    def get(self, request):
        standard = [
            {'name': name}
            for name, _ in Listing.CATEGORY_CHOICES
        ]
        custom = CategorySerializer(
            Category.objects.all(),
            many=True
        ).data
        names = {item['name'] for item in standard}
        return Response(
            standard + [item for item in custom if item['name'] not in names]
        )

    def post(self, request):
        raw_name = request.data.get('name')
        if not isinstance(raw_name, str):
            return Response(
                {'error': 'Category name must be text.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        name = raw_name.strip()
        if not name or len(name) > 30:
            return Response(
                {'error': 'Category name must be between 1 and 30 characters.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        existing = next(
            (
                category for category, _ in Listing.CATEGORY_CHOICES
                if category.casefold() == name.casefold()
            ),
            None
        )
        if existing:
            return Response({'name': existing})

        category, created = Category.objects.get_or_create(
            name__iexact=name,
            defaults={'name': name, 'created_by': request.user}
        )
        if not created and category.name.casefold() != name.casefold():
            return Response(
                {'error': 'A category with this name already exists.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        return Response(
            CategorySerializer(category).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK
        )


class FavoriteListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        favorites = Favorite.objects.filter(
            user=request.user,
            listing__in=visible_listings_for(request.user)
        ).select_related('listing').order_by('-created_at')
        return Response(
            ListingSerializer(
                [favorite.listing for favorite in favorites],
                many=True
            ).data
        )

    def post(self, request):
        listing = get_object_or_404(
            visible_listings_for(request.user),
            pk=request.data.get('listing_id')
        )
        favorite, created = Favorite.objects.get_or_create(
            user=request.user,
            listing=listing
        )
        if not created:
            favorite.delete()
        return Response({'favorited': created})


class FavoriteDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, listing_id):
        Favorite.objects.filter(
            user=request.user,
            listing_id=listing_id
        ).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class RecentlyViewedView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        recent_items = RecentlyViewed.objects.filter(
            user=request.user,
            listing__in=visible_listings_for(request.user)
        ).select_related('listing').order_by('-viewed_at')[:30]
        return Response(
            ListingSerializer(
                [recent_item.listing for recent_item in recent_items],
                many=True
            ).data
        )

    def post(self, request):
        listing = get_object_or_404(
            visible_listings_for(request.user),
            pk=request.data.get('listing_id')
        )
        RecentlyViewed.objects.update_or_create(
            user=request.user,
            listing=listing,
            defaults={'viewed_at': timezone.now()}
        )
        return Response(status=status.HTTP_204_NO_CONTENT)


# 2. Get one listing using its ID
class ListingDetailView(generics.RetrieveAPIView):
    serializer_class = ListingSerializer

    def get_queryset(self):
        return visible_listings_for(self.request.user)


# 3. Create a new listing
class ListingCreateView(generics.CreateAPIView):
    queryset = Listing.objects.all()
    serializer_class = ListingSerializer
    permission_classes = [IsAuthenticated, IsSellerOwnerOrReadOnly]

    def perform_create(self, serializer):
        # Automatically assign the logged-in seller
        serializer.save(seller=self.request.user)


# 4. View and update an existing listing
class ListingUpdateView(generics.RetrieveUpdateAPIView):
    serializer_class = ListingSerializer
    permission_classes = [IsSellerOwnerOrReadOnly]

    def get_queryset(self):
        return visible_listings_for(self.request.user)


# 5. Delete a listing
class ListingDeleteView(generics.DestroyAPIView):
    serializer_class = ListingSerializer
    permission_classes = [IsSellerOwnerOrReadOnly]

    def get_queryset(self):
        return visible_listings_for(self.request.user)
