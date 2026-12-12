
from rest_framework import serializers
from .models import Category, Listing


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name']


class ListingSerializer(serializers.ModelSerializer):
    category = serializers.CharField(max_length=30)

    class Meta:
        model = Listing
        fields = '__all__'
        read_only_fields = ['seller']

    def validate_category(self, value):
        standard_categories = {
            name for name, _ in Listing.CATEGORY_CHOICES
        }
        custom_exists = Category.objects.filter(
            name__iexact=value.strip()
        ).exists()

        if value not in standard_categories and not custom_exists:
            raise serializers.ValidationError(
                'Choose an existing category or create a new one.'
            )

        return value.strip()
