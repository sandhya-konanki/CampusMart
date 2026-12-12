from rest_framework import status
from rest_framework_simplejwt.tokens import AccessToken
from rest_framework.test import APITestCase

from users.models import User


class SellerDashboardTests(APITestCase):
    def setUp(self):
        self.seller = User.objects.create_user(
            username='dashboard-seller',
            password='test-password',
            user_type='seller'
        )
        self.student = User.objects.create_user(
            username='dashboard-student',
            password='test-password',
            user_type='student'
        )

    def authenticate(self, user, role):
        token = AccessToken.for_user(user)
        token['active_role'] = role
        self.client.credentials(
            HTTP_AUTHORIZATION=f'Bearer {token}'
        )

    def test_seller_can_load_dashboard_and_orders(self):
        self.authenticate(self.seller, 'seller')

        dashboard_response = self.client.get('/api/seller/dashboard/')
        orders_response = self.client.get('/api/seller/orders/')

        self.assertEqual(dashboard_response.status_code, status.HTTP_200_OK)
        self.assertEqual(dashboard_response.data['total_listings'], 0)
        self.assertEqual(dashboard_response.data['total_orders'], 0)
        self.assertEqual(orders_response.status_code, status.HTTP_200_OK)
        self.assertEqual(orders_response.data, [])

    def test_student_role_cannot_load_seller_dashboard(self):
        self.authenticate(self.student, 'student')

        response = self.client.get('/api/seller/dashboard/')

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )
