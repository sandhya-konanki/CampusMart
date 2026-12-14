from decimal import Decimal

from rest_framework import status
from rest_framework.test import APITestCase

from users.models import User
from listings.models import Listing
from cart.models import Cart, CartItem
from notifications.models import Notification
from .models import Order, OrderItem


class SeniorDealCheckoutTests(APITestCase):

    def setUp(self):
        self.student = User.objects.create_user(
            username='student',
            password='test-password',
            study_year=2
        )
        self.seller = User.objects.create_user(
            username='seller',
            password='test-password',
            user_type='seller'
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
        cart = Cart.objects.create(user=self.student)
        CartItem.objects.create(
            cart=cart,
            listing=self.senior_listing
        )
        self.client.force_authenticate(self.student)

    def test_regular_student_cannot_checkout_senior_deal(self):
        response = self.client.post(
            '/api/orders/checkout/',
            {
                'payment_method': 'Cash',
                'meetup_point': 'Library',
                'meetup_date': '2099-01-01',
                'meetup_time': '12:00',
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )
        self.assertFalse(Order.objects.exists())

    def test_checkout_requires_meetup_date(self):
        response = self.client.post(
            '/api/orders/checkout/',
            {
                'payment_method': 'Cash',
                'meetup_point': 'Library',
            },
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(
            response.data['error'],
            'A valid meetup date is required'
        )
        self.assertFalse(Order.objects.exists())

    def test_checkout_requires_meetup_time(self):
        response = self.client.post(
            '/api/orders/checkout/',
            {
                'payment_method': 'Cash',
                'meetup_point': 'Library',
                'meetup_date': '2099-01-01',
            },
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(
            response.data['error'],
            'A valid meetup time is required'
        )
        self.assertFalse(Order.objects.exists())

    def test_checkout_rejects_long_meetup_point(self):
        response = self.client.post(
            '/api/orders/checkout/',
            {
                'payment_method': 'Cash',
                'meetup_point': 'L' * 201,
                'meetup_date': '2099-01-01',
                'meetup_time': '12:00',
            },
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(
            response.data['error'],
            'Meetup point cannot exceed 200 characters'
        )
        self.assertFalse(Order.objects.exists())

    def test_buyer_can_cancel_pending_order(self):
        order = Order.objects.create(
            buyer=self.student,
            total_amount=Decimal('10.00'),
            payment_method='Cash',
            meetup_point='Library',
            meetup_date='2099-01-01',
            meetup_time='12:00',
        )
        OrderItem.objects.create(
            order=order,
            listing=self.senior_listing,
            title=self.senior_listing.title,
            price=self.senior_listing.price,
        )

        response = self.client.post(f'/api/orders/{order.id}/cancel/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        order.refresh_from_db()
        self.assertEqual(order.status, 'Cancelled')
        self.assertEqual(order.items.get().status, 'cancelled')

    def test_buyer_cannot_cancel_confirmed_order(self):
        order = Order.objects.create(
            buyer=self.student,
            total_amount=Decimal('10.00'),
            payment_method='Cash',
            meetup_point='Library',
            meetup_date='2099-01-01',
            meetup_time='12:00',
            status='Confirmed',
        )

        response = self.client.post(f'/api/orders/{order.id}/cancel/')

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        order.refresh_from_db()
        self.assertEqual(order.status, 'Confirmed')

    def test_successful_checkout_creates_order_confirmation(self):
        cart = Cart.objects.get(user=self.student)
        cart.items.all().delete()
        listing = Listing.objects.create(
            title='Available book',
            hostel='Block A',
            condition='Good',
            category='Books',
            price=Decimal('20.00'),
            seller=self.seller
        )
        CartItem.objects.create(cart=cart, listing=listing)

        response = self.client.post(
            '/api/orders/checkout/',
            {
                'payment_method': 'Cash',
                'meetup_point': 'Library',
                'meetup_date': '2099-01-01',
                'meetup_time': '14:30',
            },
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        order = Order.objects.get(pk=response.data['id'])
        self.assertEqual(order.status, 'Pending')
        self.assertEqual(str(order.meetup_date), '2099-01-01')
        self.assertEqual(str(order.meetup_time), '14:30:00')
        self.assertEqual(response.data['meetup_date'], '2099-01-01')
        self.assertEqual(response.data['meetup_time'], '14:30:00')
        self.assertTrue(
            Notification.objects.filter(
                user=self.student,
                title='Order placed',
                link=f'/orders/{order.id}'
            ).exists()
        )
