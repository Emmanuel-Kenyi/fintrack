from django.conf import settings
from django.db import models


class Notification(models.Model):
    TYPES = [
        ("BUDGET_WARNING", "Budget Warning"),
        ("BUDGET_EXCEEDED", "Budget Exceeded"),
        ("LARGE_EXPENSE", "Large Expense"),
        ("RECURRING", "Recurring Transaction"),
        ("SAVINGS_GOAL", "Savings Goal"),
        ("SYSTEM", "System"),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications")
    title = models.CharField(max_length=120)
    message = models.TextField()
    notification_type = models.CharField(max_length=30, choices=TYPES, default="SYSTEM")
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title
