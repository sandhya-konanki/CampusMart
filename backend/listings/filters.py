
import django_filters
from .models import Listing


class ListingFilter(django_filters.FilterSet):

    # Filter Senior-Only Deals
    isseniordeal = django_filters.BooleanFilter(
        field_name='isSeniorDeal'
    )

    # Show listings with rating greater than or equal to the given value
    rating = django_filters.NumberFilter(
        field_name='rating',
        lookup_expr='gte'
    )

    class Meta:
        model = Listing
        fields = [
            'category',
            'hostel',
            'isseniordeal',
            'rating',
        ]
