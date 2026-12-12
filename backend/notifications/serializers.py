from rest_framework import serializers

from .models import MonthlyEmailPreference, Notification


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'title', 'message', 'link', 'is_read', 'created_at']
        read_only_fields = fields


class MonthlyEmailPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = MonthlyEmailPreference
        fields = ['enabled']

    def validate_enabled(self, value):
        if value and not self.instance.user.email:
            raise serializers.ValidationError(
                'Add an email address to your account before subscribing.'
            )
        return value
