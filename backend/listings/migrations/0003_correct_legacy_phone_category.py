from django.db import migrations


def correct_legacy_phone_category(apps, schema_editor):
    Listing = apps.get_model('listings', 'Listing')
    Listing.objects.filter(
        title__iexact='phone',
        category='Books'
    ).update(category='Electronics')


class Migration(migrations.Migration):

    dependencies = [
        ('listings', '0002_listing_created_at_listing_isspecialoffer_and_more'),
    ]

    operations = [
        migrations.RunPython(
            correct_legacy_phone_category,
            migrations.RunPython.noop
        ),
    ]
