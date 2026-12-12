from datetime import timedelta

from django.core.management.base import BaseCommand
from django.core.mail import send_mail
from django.utils import timezone

from listings.models import Listing
from notifications.models import MonthlyEmailDelivery, MonthlyEmailPreference


class Command(BaseCommand):
    help = 'Send opted-in users the previous month’s CampusMart listing digest.'

    def handle(self, *args, **options):
        now = timezone.localtime()
        current_month_start = now.replace(
            day=1,
            hour=0,
            minute=0,
            second=0,
            microsecond=0
        )
        previous_month_end = current_month_start - timedelta(microseconds=1)
        previous_month_start = previous_month_end.replace(
            day=1,
            hour=0,
            minute=0,
            second=0,
            microsecond=0
        )
        listings = list(
            Listing.objects.filter(
                created_at__gte=previous_month_start,
                created_at__lte=previous_month_end,
                availability='Available',
                isSeniorDeal=False
            ).order_by('-created_at')[:10]
        )
        preferences = MonthlyEmailPreference.objects.filter(
            enabled=True,
            user__email__gt=''
        ).select_related('user')

        sent = 0
        period = previous_month_start.date()
        for preference in preferences.iterator():
            if MonthlyEmailDelivery.objects.filter(
                user=preference.user,
                period=period
            ).exists():
                continue

            lines = [
                'Here are some fresh finds from your campus community:',
                '',
            ]
            if listings:
                lines.extend(
                    f'- {item.title} — ₹{item.price}'
                    for item in listings
                )
            else:
                lines.append('No new listings were added last month.')
            lines.extend([
                '',
                'Visit CampusMart to explore the latest items.',
            ])
            send_mail(
                'Your monthly CampusMart update',
                '\n'.join(lines),
                None,
                [preference.user.email],
                fail_silently=False
            )
            MonthlyEmailDelivery.objects.create(
                user=preference.user,
                period=period
            )
            sent += 1

        self.stdout.write(self.style.SUCCESS(f'Sent {sent} monthly updates.'))
