from django.urls import path

from .views import (
    MyProfileView,
    RegisterView,
    CustomTokenObtainPairView,
    ForgotPasswordQuestionView,
    ResetPasswordView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', CustomTokenObtainPairView.as_view(), name='login'),
    path('profile/', MyProfileView.as_view(), name='profile'),

    path(
        'forgot-password/question/',
        ForgotPasswordQuestionView.as_view(),
        name='forgot-password-question'
    ),

    path(
        'forgot-password/reset/',
        ResetPasswordView.as_view(),
        name='forgot-password-reset'
    ),
]