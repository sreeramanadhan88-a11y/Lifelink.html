from rest_framework import serializers
from .models import DonorProfile


class DonorProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = DonorProfile
        fields = [
            "id",
            "phone_number",
            "city",
            "organs_willing_to_donate",
            "consent_given",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]