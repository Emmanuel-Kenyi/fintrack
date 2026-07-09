from django.urls import path

from .views import BudgetPerformanceView, CategoryExpensesView, DashboardView, MonthlySummaryView

urlpatterns = [
    path("dashboard/", DashboardView.as_view(), name="dashboard-report"),
    path("monthly-summary/", MonthlySummaryView.as_view(), name="monthly-summary"),
    path("category-expenses/", CategoryExpensesView.as_view(), name="category-expenses"),
    path("budget-performance/", BudgetPerformanceView.as_view(), name="budget-performance"),
]
