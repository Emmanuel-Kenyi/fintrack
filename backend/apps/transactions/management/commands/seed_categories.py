from django.core.management.base import BaseCommand

from apps.transactions.models import Category


DEFAULT_CATEGORIES = [
    ("Salary", "INCOME", "briefcase", "#16a34a"),
    ("Business", "INCOME", "building", "#059669"),
    ("Freelance", "INCOME", "laptop", "#0d9488"),
    ("Gift", "INCOME", "gift", "#22c55e"),
    ("Other Income", "INCOME", "plus-circle", "#65a30d"),
    ("Food", "EXPENSE", "utensils", "#ef4444"),
    ("Transport", "EXPENSE", "bus", "#f97316"),
    ("Rent", "EXPENSE", "home", "#dc2626"),
    ("Utilities", "EXPENSE", "plug", "#ca8a04"),
    ("Health", "EXPENSE", "heart-pulse", "#e11d48"),
    ("Education", "EXPENSE", "graduation-cap", "#2563eb"),
    ("Entertainment", "EXPENSE", "music", "#7c3aed"),
    ("Shopping", "EXPENSE", "shopping-bag", "#db2777"),
    ("Savings", "EXPENSE", "piggy-bank", "#0891b2"),
    ("Family Support", "EXPENSE", "users", "#4f46e5"),
    ("Other Expense", "EXPENSE", "minus-circle", "#64748b"),
]


class Command(BaseCommand):
    help = "Seed default income and expense categories."

    def handle(self, *args, **options):
        created = 0
        for name, category_type, icon, color in DEFAULT_CATEGORIES:
            _, was_created = Category.objects.update_or_create(
                user=None,
                name=name,
                type=category_type,
                defaults={"icon": icon, "color": color, "is_default": True},
            )
            created += int(was_created)
        self.stdout.write(self.style.SUCCESS(f"Default categories ready. Created {created}."))
