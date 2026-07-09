from django.db.models import Sum
from django.db.models.functions import ExtractMonth, ExtractYear
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.budgets.models import Budget, SavingsGoal
from apps.budgets.serializers import BudgetSerializer, SavingsGoalSerializer
from apps.transactions.models import Account, Transaction
from apps.transactions.serializers import AccountSerializer, TransactionSerializer


def money_total(queryset):
    return queryset.aggregate(total=Sum("amount"))["total"] or 0


class DashboardView(APIView):
    def get(self, request):
        transactions = Transaction.objects.filter(user=request.user)
        income = money_total(transactions.filter(transaction_type="INCOME"))
        expenses = money_total(transactions.filter(transaction_type="EXPENSE"))
        accounts = Account.objects.filter(user=request.user)
        budgets = Budget.objects.filter(user=request.user).select_related("category")
        goals = SavingsGoal.objects.filter(user=request.user)

        return Response(
            {
                "total_income": income,
                "total_expenses": expenses,
                "current_balance": sum(account.balance for account in accounts),
                "active_budgets": budgets.count(),
                "recent_transactions": TransactionSerializer(
                    transactions.select_related("account", "category")[:5],
                    many=True,
                    context={"request": request},
                ).data,
                "monthly_income_vs_expenses": monthly_income_expenses(transactions),
                "expenses_by_category": expenses_by_category(transactions),
                "account_balances": AccountSerializer(accounts, many=True).data,
                "budget_performance": BudgetSerializer(budgets, many=True, context={"request": request}).data,
                "savings_goal_progress": SavingsGoalSerializer(goals, many=True).data,
            }
        )


class MonthlySummaryView(APIView):
    def get(self, request):
        return Response(
            monthly_income_expenses(Transaction.objects.filter(user=request.user))
        )


class CategoryExpensesView(APIView):
    def get(self, request):
        return Response(
            expenses_by_category(Transaction.objects.filter(user=request.user))
        )


class BudgetPerformanceView(APIView):
    def get(self, request):
        budgets = Budget.objects.filter(user=request.user).select_related("category")
        return Response(BudgetSerializer(budgets, many=True, context={"request": request}).data)


def monthly_income_expenses(transactions):
    rows = (
        transactions.annotate(year=ExtractYear("date"), month=ExtractMonth("date"))
        .values("year", "month", "transaction_type")
        .annotate(total=Sum("amount"))
        .order_by("year", "month")
    )
    data = {}
    for row in rows:
        key = f"{row['year']}-{row['month']:02d}"
        data.setdefault(key, {"month": key, "income": 0, "expenses": 0})
        if row["transaction_type"] == "INCOME":
            data[key]["income"] = row["total"]
        else:
            data[key]["expenses"] = row["total"]
    return list(data.values())


def expenses_by_category(transactions):
    return list(
        transactions.filter(transaction_type="EXPENSE")
        .values("category__name", "category__color")
        .annotate(total=Sum("amount"))
        .order_by("-total")
    )
