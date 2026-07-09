from django.conf import settings
from django.db import models
from django.db.models import Sum


class Budget(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="budgets")
    category = models.ForeignKey("transactions.Category", on_delete=models.CASCADE, related_name="budgets")
    amount = models.DecimalField(max_digits=14, decimal_places=2)
    month = models.PositiveSmallIntegerField()
    year = models.PositiveSmallIntegerField()
    alert_threshold = models.PositiveSmallIntegerField(default=80)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-year", "-month", "category__name"]
        unique_together = ("user", "category", "month", "year")

    def __str__(self):
        return f"{self.category.name} {self.month}/{self.year}"

    @property
    def spent_amount(self):
        total = self.user.transactions.filter(
            category=self.category,
            transaction_type="EXPENSE",
            date__month=self.month,
            date__year=self.year,
        ).aggregate(total=Sum("amount"))["total"]
        return total or 0

    @property
    def remaining_amount(self):
        return self.amount - self.spent_amount

    @property
    def status(self):
        spent = self.spent_amount
        if spent > self.amount:
            return "EXCEEDED"
        if spent >= self.amount * self.alert_threshold / 100:
            return "WARNING"
        return "SAFE"


class SavingsGoal(models.Model):
    STATUSES = [
        ("ACTIVE", "Active"),
        ("COMPLETED", "Completed"),
        ("CANCELLED", "Cancelled"),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="savings_goals")
    title = models.CharField(max_length=120)
    target_amount = models.DecimalField(max_digits=14, decimal_places=2)
    current_amount = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    deadline = models.DateField()
    status = models.CharField(max_length=20, choices=STATUSES, default="ACTIVE")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["deadline", "title"]

    def save(self, *args, **kwargs):
        if self.current_amount >= self.target_amount and self.status == "ACTIVE":
            self.status = "COMPLETED"
        super().save(*args, **kwargs)

    @property
    def progress_percentage(self):
        if self.target_amount == 0:
            return 0
        return min(round((self.current_amount / self.target_amount) * 100, 2), 100)

    def __str__(self):
        return self.title
