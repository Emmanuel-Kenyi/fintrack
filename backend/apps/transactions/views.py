from django.db.models import Q
from django_filters import rest_framework as filters
from rest_framework import exceptions, viewsets

from apps.notifications.services import evaluate_budget_alerts, notify_large_expense

from .models import Account, Category, Transaction
from .serializers import AccountSerializer, CategorySerializer, TransactionSerializer


class AccountViewSet(viewsets.ModelViewSet):
    serializer_class = AccountSerializer

    def get_queryset(self):
        return Account.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer

    def get_queryset(self):
        return Category.objects.filter(Q(user=self.request.user) | Q(user__isnull=True))

    def perform_create(self, serializer):
        serializer.save(user=self.request.user, is_default=False)

    def perform_update(self, serializer):
        instance = self.get_object()
        if instance.is_default or instance.user_id is None:
            raise exceptions.PermissionDenied("Default categories cannot be edited.")
        serializer.save(user=self.request.user, is_default=False)

    def perform_destroy(self, instance):
        if instance.is_default or instance.user_id is None:
            raise exceptions.PermissionDenied("Default categories cannot be deleted.")
        if instance.user_id != self.request.user.id:
            raise exceptions.PermissionDenied("You can only delete your own categories.")
        instance.delete()


class TransactionFilter(filters.FilterSet):
    start_date = filters.DateFilter(field_name="date", lookup_expr="gte")
    end_date = filters.DateFilter(field_name="date", lookup_expr="lte")
    type = filters.CharFilter(field_name="transaction_type")

    class Meta:
        model = Transaction
        fields = ["account", "category", "type", "start_date", "end_date"]


class TransactionViewSet(viewsets.ModelViewSet):
    serializer_class = TransactionSerializer
    filterset_class = TransactionFilter
    search_fields = ["description", "notes"]
    ordering_fields = ["date", "amount", "created_at"]

    def get_queryset(self):
        return (
            Transaction.objects.filter(user=self.request.user)
            .select_related("account", "category")
        )

    def perform_create(self, serializer):
        transaction = serializer.save(user=self.request.user)
        notify_large_expense(transaction)
        evaluate_budget_alerts(
            transaction.user,
            transaction.category,
            transaction.date.month,
            transaction.date.year,
        )

    def perform_update(self, serializer):
        transaction = serializer.save(user=self.request.user)
        evaluate_budget_alerts(
            transaction.user,
            transaction.category,
            transaction.date.month,
            transaction.date.year,
        )
