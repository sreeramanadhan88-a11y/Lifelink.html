from django.contrib import admin
from .models import HospitalProfile


@admin.register(HospitalProfile)
class HospitalProfileAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "hospital_name",
        "city",
        "phone_number",
        "verification_status",
    )

    list_filter = ("verification_status", "city")

    search_fields = (
        "hospital_name",
        "registration_number",
        "city",
    )