from django.contrib import admin

from .models import Budget, SavingsGoal


@admin.register(Budget)
class BudgetAdmin(admin.ModelAdmin):
    list_display = ("category", "user", "amount", "month", "year", "alert_threshold")
    list_filter = ("month", "year")
    search_fields = ("category__name", "user__email")


@admin.register(SavingsGoal)
class SavingsGoalAdmin(admin.ModelAdmin):
    list_display = ("title", "user", "target_amount", "current_amount", "deadline", "status")
    list_filter = ("status", "deadline")
    search_fields = ("title", "user__email")
