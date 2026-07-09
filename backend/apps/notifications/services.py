from django.conf import settings
from django.db.models import Sum

from apps.notifications.models import Notification


def create_notification(user, title, message, notification_type):
    return Notification.objects.create(
        user=user,
        title=title,
        message=message,
        notification_type=notification_type,
    )


def notify_large_expense(transaction):
    if (
        transaction.transaction_type == "EXPENSE"
        and transaction.amount >= settings.LARGE_EXPENSE_THRESHOLD
    ):
        create_notification(
            transaction.user,
            "Large expense recorded",
            f"{transaction.description} was recorded for {transaction.amount}.",
            "LARGE_EXPENSE",
        )


def evaluate_budget_alerts(user, category, month, year):
    from apps.budgets.models import Budget

    budgets = Budget.objects.filter(user=user, category=category, month=month, year=year)
    for budget in budgets:
        spent = budget.spent_amount
        threshold_amount = budget.amount * budget.alert_threshold / 100
        if spent > budget.amount:
            create_notification(
                user,
                "Budget exceeded",
                f"You have exceeded your {category.name} budget.",
                "BUDGET_EXCEEDED",
            )
        elif spent >= threshold_amount:
            create_notification(
                user,
                "Budget nearing limit",
                f"You have reached {budget.alert_threshold}% of your {category.name} budget.",
                "BUDGET_WARNING",
            )


def notify_savings_deadline(goal):
    create_notification(
        goal.user,
        "Savings goal deadline approaching",
        f"{goal.title} is due on {goal.deadline}.",
        "SAVINGS_GOAL",
    )
