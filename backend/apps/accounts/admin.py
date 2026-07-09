from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    model = User
    list_display = ("email", "full_name", "preferred_currency", "is_staff", "date_joined")
    search_fields = ("email", "full_name", "phone_number")
    ordering = ("email",)
    fieldsets = UserAdmin.fieldsets + (
        ("FinTrack profile", {"fields": ("full_name", "phone_number", "preferred_currency", "profile_image")}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ("FinTrack profile", {"fields": ("email", "full_name", "preferred_currency")}),
    )
