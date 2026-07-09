from rest_framework import viewsets

from .models import Budget, SavingsGoal
from .serializers import BudgetSerializer, SavingsGoalSerializer


class BudgetViewSet(viewsets.ModelViewSet):
    serializer_class = BudgetSerializer
    filterset_fields = ["month", "year", "category"]
    ordering_fields = ["year", "month", "amount", "created_at"]

    def get_queryset(self):
        return Budget.objects.filter(user=self.request.user).select_related("category")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        serializer.save(user=self.request.user)


class SavingsGoalViewSet(viewsets.ModelViewSet):
    serializer_class = SavingsGoalSerializer
    filterset_fields = ["status"]
    ordering_fields = ["deadline", "target_amount", "current_amount", "created_at"]

    def get_queryset(self):
        return SavingsGoal.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        serializer.save(user=self.request.user)
