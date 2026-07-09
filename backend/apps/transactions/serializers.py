from rest_framework import serializers

from .models import Account, Category, Transaction


class AccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = Account
        fields = ["id", "name", "account_type", "currency", "balance", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "type", "icon", "color", "is_default"]
        read_only_fields = ["id", "is_default"]


class TransactionSerializer(serializers.ModelSerializer):
    account_name = serializers.CharField(source="account.name", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_color = serializers.CharField(source="category.color", read_only=True)

    class Meta:
        model = Transaction
        fields = [
            "id",
            "account",
            "account_name",
            "category",
            "category_name",
            "category_color",
            "transaction_type",
            "amount",
            "description",
            "date",
            "notes",
            "is_recurring",
            "recurring_frequency",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate(self, attrs):
        request = self.context["request"]
        account = attrs.get("account", getattr(self.instance, "account", None))
        category = attrs.get("category", getattr(self.instance, "category", None))
        tx_type = attrs.get("transaction_type", getattr(self.instance, "transaction_type", None))
        is_recurring = attrs.get("is_recurring", getattr(self.instance, "is_recurring", False))
        recurring_frequency = attrs.get(
            "recurring_frequency",
            getattr(self.instance, "recurring_frequency", None),
        )

        if account and account.user_id != request.user.id:
            raise serializers.ValidationError({"account": "Invalid account."})
        if category and category.user_id not in (None, request.user.id):
            raise serializers.ValidationError({"category": "Invalid category."})
        if category and tx_type and category.type != tx_type:
            raise serializers.ValidationError({"category": "Category type must match transaction type."})
        if is_recurring and not recurring_frequency:
            raise serializers.ValidationError({"recurring_frequency": "Required for recurring transactions."})
        return attrs


class TransactionListSerializer(TransactionSerializer):
    class Meta(TransactionSerializer.Meta):
        fields = TransactionSerializer.Meta.fields
