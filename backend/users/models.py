from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):

    USER_TYPE_CHOICES = (
        ('student', 'Student'),
        ('seller', 'Seller'),
    )

    SECURITY_QUESTION_CHOICES = (
        ('What was your childhood nickname?', 'What was your childhood nickname?'),
        ('What was the name of your first school?', 'What was the name of your first school?'),
        ('Who was your favourite teacher?', 'Who was your favourite teacher?'),
        ('What is your favourite book?', 'What is your favourite book?'),
    )

    user_type = models.CharField(
        max_length=10,
        choices=USER_TYPE_CHOICES,
        default='student'
    )

    security_question = models.CharField(
        max_length=150,
        choices=SECURITY_QUESTION_CHOICES,
        blank=True,
        null=True
    )

    security_answer_hash = models.CharField(
        max_length=128,
        blank=True,
        null=True
    )