from rest_framework import serializers

from apps.transactions.models import Category

from .models import Budget, SavingsGoal


class BudgetSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    spent_amount = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    remaining_amount = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    status = serializers.CharField(read_only=True)

    class Meta:
        model = Budget
        fields = [
            "id",
            "category",
            "category_name",
            "amount",
            "month",
            "year",
            "alert_threshold",
            "spent_amount",
            "remaining_amount",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate(self, attrs):
        request = self.context["request"]
        category = attrs.get("category", getattr(self.instance, "category", None))
        month = attrs.get("month", getattr(self.instance, "month", None))
        threshold = attrs.get("alert_threshold", getattr(self.instance, "alert_threshold", 80))

        if category and category.type != "EXPENSE":
            raise serializers.ValidationError({"category": "Budgets can only be created for expense categories."})
        if category and category.user_id not in (None, request.user.id):
            raise serializers.ValidationError({"category": "Invalid category."})
        if month and not 1 <= month <= 12:
            raise serializers.ValidationError({"month": "Month must be between 1 and 12."})
        if not 1 <= threshold <= 100:
            raise serializers.ValidationError({"alert_threshold": "Threshold must be between 1 and 100."})
        return attrs


class SavingsGoalSerializer(serializers.ModelSerializer):
    progress_percentage = serializers.DecimalField(max_digits=5, decimal_places=2, read_only=True)

    class Meta:
        model = SavingsGoal
        fields = [
            "id",
            "title",
            "target_amount",
            "current_amount",
            "deadline",
            "status",
            "progress_percentage",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]
