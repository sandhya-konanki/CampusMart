from django.db import migrations, models


def migrate_existing_item_statuses(apps, schema_editor):
    Order = apps.get_model('orders', 'Order')
    OrderItem = apps.get_model('orders', 'OrderItem')

    mapping = {
        'Pending': 'placed',
        'Confirmed': 'shipped',
        'Completed': 'delivered',
        'Cancelled': 'cancelled',
    }

    for order in Order.objects.all().iterator():
        item_status = mapping.get(order.status, 'placed')

        OrderItem.objects.filter(order_id=order.id).update(
            status=item_status
        )


class Migration(migrations.Migration):

    dependencies = [
        ('orders', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='orderitem',
            name='status',
            field=models.CharField(
                choices=[
                    ('placed', 'Placed'),
                    ('shipped', 'Shipped'),
                    ('delivered', 'Delivered'),
                    ('cancelled', 'Cancelled'),
                ],
                default='placed',
                max_length=20
            ),
        ),

        migrations.RunPython(
            migrate_existing_item_statuses,
            migrations.RunPython.noop
        ),
    ]