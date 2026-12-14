from django.contrib import admin
from .models import RecipientProfile,RecipientRequest


@admin.register(RecipientProfile)
class RecipientProfileAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "organ_required",
        "request_status",
        "city",
    )

    list_filter = ("organ_required", "request_status")
    search_fields = ("user__username", "city")

admin.site.register(RecipientRequest)

from .models import RecipientDocument

admin.site.register(RecipientDocument)