from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.budgets.models import SavingsGoal
from apps.notifications.services import create_notification
from apps.transactions.models import Transaction


class Command(BaseCommand):
    help = "Generate recurring transaction and savings-goal reminder notifications."

    def handle(self, *args, **options):
        today = timezone.localdate()
        soon = today + timedelta(days=7)
        created = 0

        recurring = Transaction.objects.filter(is_recurring=True, date__lte=today).select_related("user")
        for transaction in recurring:
            create_notification(
                transaction.user,
                "Recurring transaction reminder",
                f"{transaction.description} is marked as {transaction.recurring_frequency.lower()} recurring.",
                "RECURRING",
            )
            created += 1

        goals = SavingsGoal.objects.filter(status="ACTIVE", deadline__range=(today, soon)).select_related("user")
        for goal in goals:
            create_notification(
                goal.user,
                "Savings goal deadline approaching",
                f"{goal.title} is due on {goal.deadline}.",
                "SAVINGS_GOAL",
            )
            created += 1

        self.stdout.write(self.style.SUCCESS(f"Generated {created} alert notifications."))
