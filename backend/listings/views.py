
from rest_framework import generics, filters
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.permissions import IsAuthenticated

from .models import Listing
from .serializers import ListingSerializer
from .filters import ListingFilter
from .permissions import IsSellerOwnerOrReadOnly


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
        queryset = Listing.objects.all()

        # Visitors cannot see Senior-Only Deals
        if not self.request.user.is_authenticated:
            queryset = queryset.filter(isSeniorDeal=False)

        return queryset


# 2. Get one listing using its ID
class ListingDetailView(generics.RetrieveAPIView):
    serializer_class = ListingSerializer

    def get_queryset(self):
        queryset = Listing.objects.all()

        # Visitors cannot access Senior-Only Deals directly
        if not self.request.user.is_authenticated:
            queryset = queryset.filter(isSeniorDeal=False)

        return queryset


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
    queryset = Listing.objects.all()
    serializer_class = ListingSerializer
    permission_classes = [IsSellerOwnerOrReadOnly]


# 5. Delete a listing
class ListingDeleteView(generics.DestroyAPIView):
    queryset = Listing.objects.all()
    serializer_class = ListingSerializer
    permission_classes = [IsSellerOwnerOrReadOnly]
