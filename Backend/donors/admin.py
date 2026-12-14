from django.contrib import admin
from .models import DonorProfile


@admin.register(DonorProfile)
class DonorProfileAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'user',
        'phone_number',
        'city',
        'consent_given',
    )

    search_fields = ('user__username', 'city')
    list_filter = ('consent_given',)