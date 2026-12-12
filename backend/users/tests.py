from rest_framework import status
from rest_framework.test import APITestCase

from .models import User


class StudyYearProfileTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username='student',
            password='test-password',
            study_year=2
        )
        self.client.force_authenticate(self.user)

    def test_profile_can_update_study_year(self):
        response = self.client.patch(
            '/api/users/profile/',
            {'study_year': 3},
            format='json'
        )

        self.user.refresh_from_db()

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['study_year'], 3)
        self.assertTrue(self.user.can_access_senior_deals)

    def test_profile_rejects_unsupported_study_year(self):
        response = self.client.patch(
            '/api/users/profile/',
            {'study_year': 5},
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )
        self.user.refresh_from_db()
        self.assertEqual(self.user.study_year, 2)
