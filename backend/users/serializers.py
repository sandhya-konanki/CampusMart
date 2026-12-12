
from django.contrib.auth.hashers import make_password, check_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import User


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=6
    )

    user_type = serializers.ChoiceField(
        choices=User.USER_TYPE_CHOICES,
        default='student'
    )

    study_year = serializers.ChoiceField(
        choices=User.STUDY_YEAR_CHOICES,
        required=False,
        allow_null=True
    )

    security_answer = serializers.CharField(
        write_only=True,
        min_length=2
    )

    security_question = serializers.ChoiceField(
        choices=User.SECURITY_QUESTION_CHOICES
    )

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'password',
            'user_type',
            'study_year',
            'security_question',
            'security_answer'
        ]

    def create(self, validated_data):
        security_answer = validated_data.pop('security_answer')
        security_question = validated_data.pop('security_question')
        user_type = validated_data.pop('user_type', 'student')

        return User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            user_type=user_type,
            study_year=validated_data.get('study_year'),
            security_question=security_question,
            security_answer_hash=make_password(
                security_answer.strip().casefold()
            )
        )


class ForgotPasswordQuestionSerializer(serializers.Serializer):

    username = serializers.CharField()

    def validate_username(self, value):
        try:
            user = User.objects.get(username__iexact=value.strip())
        except User.DoesNotExist:
            raise serializers.ValidationError('Username not found.')

        if not user.security_question or not user.security_answer_hash:
            raise serializers.ValidationError(
                'Password recovery is not configured for this account.'
            )

        return user.username


class ResetPasswordSerializer(serializers.Serializer):

    username = serializers.CharField()
    security_answer = serializers.CharField()
    new_password = serializers.CharField(min_length=6, write_only=True)
    confirm_password = serializers.CharField(min_length=6, write_only=True)

    def validate(self, attrs):
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError({
                'confirm_password': 'Passwords do not match.'
            })

        try:
            user = User.objects.get(username__iexact=attrs['username'].strip())
        except User.DoesNotExist:
            raise serializers.ValidationError({
                'username': 'Invalid username or security answer.'
            })

        if (
            not user.security_answer_hash
            or not check_password(
                attrs['security_answer'].strip().casefold(),
                user.security_answer_hash
            )
        ):
            raise serializers.ValidationError({
                'security_answer': 'Incorrect security answer.'
            })

        attrs['user'] = user
        return attrs

    def save(self):
        user = self.validated_data['user']
        user.set_password(self.validated_data['new_password'])
        user.save(update_fields=['password'])
        return user


class UserProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'user_type',
            'study_year',
            'date_joined',
        ]
        read_only_fields = ['id', 'user_type', 'date_joined']


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):

    role = serializers.ChoiceField(
        choices=[
            ('buyer', 'Buyer'),
            ('seller', 'Seller'),
        ],
        write_only=True
    )

    def validate(self, attrs):
        role = attrs.get('role')

        data = super().validate(attrs)

        if role == 'seller' and self.user.user_type != 'seller':
            raise serializers.ValidationError(
                'This account does not have Seller access.'
            )

        active_role = 'seller' if role == 'seller' else 'student'

        refresh = self.get_token(self.user)
        refresh['active_role'] = active_role

        data['refresh'] = str(refresh)
        data['access'] = str(refresh.access_token)

        return data
