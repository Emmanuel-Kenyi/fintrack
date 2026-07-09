from django.contrib import admin

from .models import Account, Category, Transaction


@admin.register(Account)
class AccountAdmin(admin.ModelAdmin):
    list_display = ("name", "user", "account_type", "currency", "balance", "updated_at")
    list_filter = ("account_type", "currency")
    search_fields = ("name", "user__email")


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "type", "user", "is_default")
    list_filter = ("type", "is_default")
    search_fields = ("name",)


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ("description", "user", "transaction_type", "amount", "account", "category", "date")
    list_filter = ("transaction_type", "date", "is_recurring")
    search_fields = ("description", "notes", "user__email")
