
from django.db import models
from django.conf import settings
from listings.models import Listing


class Cart(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='cart'
    )

    created_at = models.DateTimeField(auto_now_add=True)


class CartItem(models.Model):
    cart = models.ForeignKey(
        Cart,
        on_delete=models.CASCADE,
        related_name='items'
    )

    listing = models.ForeignKey(
        Listing,
        on_delete=models.CASCADE
    )

    quantity = models.PositiveIntegerField(default=1)
