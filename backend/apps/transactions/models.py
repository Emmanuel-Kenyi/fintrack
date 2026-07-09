from decimal import Decimal

from django.conf import settings
from django.db import models, transaction
from django.db.models import Q


class Account(models.Model):
    ACCOUNT_TYPES = [
        ("CASH", "Cash"),
        ("BANK", "Bank"),
        ("MOBILE_MONEY", "Mobile Money"),
        ("SAVINGS", "Savings"),
    ]
    CURRENCIES = [("UGX", "UGX"), ("SSP", "SSP"), ("USD", "USD"), ("KES", "KES")]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="accounts")
    name = models.CharField(max_length=100)
    account_type = models.CharField(max_length=20, choices=ACCOUNT_TYPES)
    currency = models.CharField(max_length=3, choices=CURRENCIES, default="UGX")
    balance = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]
        unique_together = ("user", "name")

    def __str__(self):
        return f"{self.name} ({self.currency})"


class Category(models.Model):
    CATEGORY_TYPES = [("INCOME", "Income"), ("EXPENSE", "Expense")]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="categories",
        blank=True,
        null=True,
    )
    name = models.CharField(max_length=80)
    type = models.CharField(max_length=10, choices=CATEGORY_TYPES)
    icon = models.CharField(max_length=40, blank=True, default="circle")
    color = models.CharField(max_length=20, blank=True, default="#2563eb")
    is_default = models.BooleanField(default=False)

    class Meta:
        ordering = ["type", "name"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "name", "type"],
                name="unique_user_category_type",
            ),
            models.UniqueConstraint(
                fields=["name", "type"],
                condition=Q(user__isnull=True),
                name="unique_default_category_type",
            ),
        ]

    def __str__(self):
        return f"{self.name} - {self.type}"


class Transaction(models.Model):
    TRANSACTION_TYPES = [("INCOME", "Income"), ("EXPENSE", "Expense")]
    RECURRING_FREQUENCIES = [
        ("DAILY", "Daily"),
        ("WEEKLY", "Weekly"),
        ("MONTHLY", "Monthly"),
        ("YEARLY", "Yearly"),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="transactions")
    account = models.ForeignKey(Account, on_delete=models.CASCADE, related_name="transactions")
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="transactions")
    transaction_type = models.CharField(max_length=10, choices=TRANSACTION_TYPES)
    amount = models.DecimalField(max_digits=14, decimal_places=2)
    description = models.CharField(max_length=255)
    date = models.DateField()
    notes = models.TextField(blank=True)
    is_recurring = models.BooleanField(default=False)
    recurring_frequency = models.CharField(
        max_length=10,
        choices=RECURRING_FREQUENCIES,
        blank=True,
        null=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-date", "-created_at"]

    def __str__(self):
        return f"{self.transaction_type} {self.amount} - {self.description}"

    @property
    def signed_amount(self):
        return self.amount if self.transaction_type == "INCOME" else -self.amount

    def _apply_to_account(self, amount):
        self.account.balance = self.account.balance + Decimal(amount)
        self.account.save(update_fields=["balance", "updated_at"])

    def save(self, *args, **kwargs):
        with transaction.atomic():
            if self.pk:
                old = Transaction.objects.select_for_update().get(pk=self.pk)
                old.account.balance -= old.signed_amount
                old.account.save(update_fields=["balance", "updated_at"])
            super().save(*args, **kwargs)
            account = Account.objects.select_for_update().get(pk=self.account_id)
            account.balance += self.signed_amount
            account.save(update_fields=["balance", "updated_at"])

    def delete(self, *args, **kwargs):
        with transaction.atomic():
            account = Account.objects.select_for_update().get(pk=self.account_id)
            account.balance -= self.signed_amount
            account.save(update_fields=["balance", "updated_at"])
            super().delete(*args, **kwargs)
