from decimal import Decimal
from datetime import timedelta

from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import AccessToken
from django.utils import timezone

from users.models import User
from .models import Favorite, Listing, RecentlyViewed


class SeniorDealVisibilityTests(APITestCase):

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
            study_year=3
        )
        self.regular_listing = Listing.objects.create(
            title='Public book',
            hostel='Block A',
            condition='Good',
            category='Books',
            price=Decimal('10.00'),
            seller=self.seller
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

    def test_regular_student_cannot_list_or_open_senior_deals(self):
        self.client.force_authenticate(self.regular_student)

        listing_response = self.client.get('/api/listings/')
        detail_response = self.client.get(
            f'/api/listings/{self.senior_listing.id}/'
        )
        filter_response = self.client.get(
            '/api/listings/?isseniordeal=true'
        )

        listing_ids = {
            listing['id'] for listing in listing_response.data['results']
        }
        self.assertIn(self.regular_listing.id, listing_ids)
        self.assertNotIn(self.senior_listing.id, listing_ids)
        self.assertEqual(detail_response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(filter_response.data['count'], 0)

    def test_third_year_student_can_view_senior_deals(self):
        self.client.force_authenticate(self.senior_student)

        listing_response = self.client.get('/api/listings/')
        detail_response = self.client.get(
            f'/api/listings/{self.senior_listing.id}/'
        )

        listing_ids = {
            listing['id'] for listing in listing_response.data['results']
        }
        self.assertIn(self.senior_listing.id, listing_ids)
        self.assertEqual(detail_response.status_code, status.HTTP_200_OK)


class MarketplaceAccountFeatureTests(APITestCase):

    def setUp(self):
        self.seller = User.objects.create_user(
            username='feature-seller',
            password='test-password',
            user_type='seller'
        )
        self.buyer = User.objects.create_user(
            username='feature-buyer',
            password='test-password'
        )
        self.offer = Listing.objects.create(
            title='Featured book',
            hostel='Block B',
            condition='Good',
            category='Books',
            price=Decimal('12.00'),
            isSpecialOffer=True,
            seller=self.seller
        )

    def test_listing_feed_defaults_to_newest_first(self):
        now = timezone.now()
        Listing.objects.filter(pk=self.offer.id).update(
            created_at=now - timedelta(days=1)
        )
        newest = Listing.objects.create(
            title='Newest item',
            hostel='Block B',
            condition='Good',
            category='Books',
            price=Decimal('15.00'),
            seller=self.seller,
            created_at=now
        )

        response = self.client.get('/api/listings/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['results'][0]['id'], newest.id)

    def test_special_offers_require_login(self):
        response = self.client.get('/api/listings/offers/')

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_buyer_can_view_offers_and_toggle_wishlist(self):
        self.client.force_authenticate(self.buyer)

        offers = self.client.get('/api/listings/offers/')
        add_favorite = self.client.post(
            '/api/listings/wishlist/',
            {'listing_id': self.offer.id},
            format='json'
        )
        favorites = self.client.get('/api/listings/wishlist/')

        self.assertEqual(offers.data[0]['id'], self.offer.id)
        self.assertEqual(add_favorite.data, {'favorited': True})
        self.assertEqual(favorites.data[0]['id'], self.offer.id)
        self.assertTrue(
            Favorite.objects.filter(
                user=self.buyer,
                listing=self.offer
            ).exists()
        )

    def test_recently_viewed_is_saved_once_per_product(self):
        self.client.force_authenticate(self.buyer)

        for _ in range(2):
            response = self.client.post(
                '/api/listings/recently-viewed/',
                {'listing_id': self.offer.id},
                format='json'
            )
            self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        self.assertEqual(
            RecentlyViewed.objects.filter(
                user=self.buyer,
                listing=self.offer
            ).count(),
            1
        )

    def test_seller_can_create_a_category_and_list_under_it(self):
        token = AccessToken.for_user(self.seller)
        token['active_role'] = 'seller'
        self.client.credentials(
            HTTP_AUTHORIZATION=f'Bearer {token}'
        )

        category_response = self.client.post(
            '/api/listings/categories/',
            {'name': 'Art Supplies'},
            format='json'
        )
        listing_response = self.client.post(
            '/api/listings/create/',
            {
                'title': 'Sketchbook',
                'hostel': 'Block C',
                'condition': 'Good',
                'category': 'Art Supplies',
                'price': '25.00',
            },
            format='json'
        )

        self.assertEqual(
            category_response.status_code,
            status.HTTP_201_CREATED
        )
        self.assertEqual(listing_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(listing_response.data['category'], 'Art Supplies')
