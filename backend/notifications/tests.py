from io import StringIO

from django.core.management import call_command
from django.core import mail
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from users.models import User
from .models import MonthlyEmailDelivery, MonthlyEmailPreference, Notification


class NotificationAccessTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username='notification-user',
            password='test-password'
        )
        self.other_user = User.objects.create_user(
            username='notification-other',
            password='test-password'
        )
        self.notification = Notification.objects.create(
            user=self.user,
            title='Order updated',
            message='Your order is on its way.',
            link='/orders/1'
        )

    def test_notification_list_is_private_to_authenticated_user(self):
        response = self.client.get('/api/notifications/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.force_authenticate(self.other_user)
        response = self.client.get('/api/notifications/')
        self.assertEqual(response.data, [])

    def test_owner_can_mark_notification_read(self):
        self.client.force_authenticate(self.user)
        response = self.client.patch(
            f'/api/notifications/{self.notification.id}/read/',
            {},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.notification.refresh_from_db()
        self.assertTrue(self.notification.is_read)

    def test_monthly_email_requires_account_email(self):
        self.client.force_authenticate(self.user)
        response = self.client.patch(
            '/api/notifications/email-preferences/',
            {'enabled': True},
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

        self.user.email = 'campusmart-user@example.com'
        self.user.save(update_fields=['email'])
        response = self.client.patch(
            '/api/notifications/email-preferences/',
            {'enabled': True},
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['enabled'])

    @override_settings(EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend')
    def test_monthly_email_command_does_not_send_duplicate_period(self):
        self.user.email = 'campusmart-user@example.com'
        self.user.save(update_fields=['email'])
        MonthlyEmailPreference.objects.create(
            user=self.user,
            enabled=True
        )

        call_command('send_monthly_update', stdout=StringIO())
        call_command('send_monthly_update', stdout=StringIO())

        self.assertEqual(
            MonthlyEmailDelivery.objects.filter(user=self.user).count(),
            1
        )
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(
            mail.outbox[0].to,
            ['campusmart-user@example.com']
        )
