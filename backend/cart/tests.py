from decimal import Decimal

from rest_framework import status
from rest_framework.test import APITestCase

from users.models import User
from listings.models import Listing
from .models import Cart, CartItem


class SeniorDealCartTests(APITestCase):

    def setUp(self):
        self.seller = User.objects.create_user(
            username='seller',
            password='test-password',
            user_type='seller'
        )
        self.regular_student = User.objects.create_user(
            username='regular',
            password='test-password',
            study_year=2
        )
        self.senior_student = User.objects.create_user(
            username='senior',
            password='test-password',
            study_year=4
        )
        self.senior_listing = Listing.objects.create(
            title='Senior book',
            hostel='Block A',
            condition='Good',
            category='Books',
            price=Decimal('10.00'),
            isSeniorDeal=True,
            seller=self.seller
        )

    def test_regular_student_cannot_add_senior_deal_to_cart(self):
        self.client.force_authenticate(self.regular_student)

        response = self.client.post(
            '/api/cart/add/',
            {'listing_id': self.senior_listing.id},
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )
        self.assertFalse(CartItem.objects.exists())

    def test_senior_student_can_add_senior_deal_to_cart(self):
        self.client.force_authenticate(self.senior_student)

        response = self.client.post(
            '/api/cart/add/',
            {'listing_id': self.senior_listing.id},
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )
        self.assertEqual(CartItem.objects.get().listing, self.senior_listing)

    def test_cart_fetch_removes_preexisting_restricted_deals(self):
        cart = Cart.objects.create(user=self.regular_student)
        CartItem.objects.create(
            cart=cart,
            listing=self.senior_listing
        )
        self.client.force_authenticate(self.regular_student)

        response = self.client.get('/api/cart/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['items'], [])
        self.assertEqual(response.data['restricted_items_removed'], 1)
        self.assertFalse(CartItem.objects.exists())
