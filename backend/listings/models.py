from django.db import models
from django.conf import settings


class Listing(models.Model):

    CONDITION_CHOICES = (
        ('Like New', 'Like New'),
        ('Good', 'Good'),
        ('Fair', 'Fair'),
    )

    CATEGORY_CHOICES = (
        ('Books', 'Books'),
        ('Electronics', 'Electronics'),
        ('Hostel Essentials', 'Hostel Essentials'),
        ('Cycles', 'Cycles'),
        ('Sports', 'Sports'),
    )

    AVAILABILITY_CHOICES = (
        ('Available', 'Available'),
        ('Sold', 'Sold'),
    )

    title = models.CharField(max_length=200)
    hostel = models.CharField(max_length=100)
    condition = models.CharField(max_length=20, choices=CONDITION_CHOICES)
    negotiable = models.BooleanField(default=False)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    imageUrl = models.URLField(blank=True, null=True)
    rating = models.DecimalField(max_digits=2, decimal_places=1, default=0)
    total_reviews = models.PositiveIntegerField(default=0)
    availability = models.CharField(
        max_length=20,
        choices=AVAILABILITY_CHOICES,
        default='Available'
    )
    isSeniorDeal = models.BooleanField(default=False)

    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='listings'
    )