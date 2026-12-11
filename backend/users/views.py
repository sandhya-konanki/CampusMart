from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView

from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import (
    RegisterSerializer,
    CustomTokenObtainPairSerializer,
    ForgotPasswordQuestionSerializer,
    ResetPasswordSerializer
)


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {'message': 'Registration successful'},
            status=status.HTTP_201_CREATED
        )


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class ForgotPasswordQuestionView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordQuestionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        username = serializer.validated_data['username']

        from .models import User
        user = User.objects.get(username__iexact=username)

        return Response({
            'security_question': user.security_question
        })


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response({
            'message': 'Password reset successful. Please login with your new password.'
        }, status=status.HTTP_200_OK)


class MyProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'user_type': user.user_type,
            'date_joined': user.date_joined,
        })

    def patch(self, request):
        user = request.user

        username = request.data.get('username')
        email = request.data.get('email')

        if username:
            user.username = username

        if email:
            user.email = email

        user.save()

        return Response({
            'message': 'Profile updated successfully',
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'user_type': user.user_type,
        })