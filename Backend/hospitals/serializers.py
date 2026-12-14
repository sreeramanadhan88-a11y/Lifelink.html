from rest_framework import serializers
from .models import HospitalProfile


class HospitalProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = HospitalProfile
        fields = [
            "id",
            "hospital_name",
            "registration_number",
            "phone_number",
            "email",
            "address",
            "city",
            "verification_status",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "verification_status",
            "created_at",
        ]