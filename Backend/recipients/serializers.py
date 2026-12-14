from rest_framework import serializers
from .models import RecipientProfile
from .models import RecipientDocument


class RecipientProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = RecipientProfile
        fields = [
            "id",
            "phone_number",
            "city",
            "organ_required",
            "request_status",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "request_status",
            "created_at",
        ]


from rest_framework import serializers
from .models import RecipientRequest

class RecipientRequestSerializer(serializers.ModelSerializer):

    class Meta:
        model = RecipientRequest
        fields = [
            "id",
            "organ_required",
            "notes",
            "status",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "status",
            "created_at",
            "updated_at",
        ]


class RecipientDocumentSerializer(serializers.ModelSerializer):

    class Meta:
        model = RecipientDocument
        fields = [
            "id",
            "title",
            "file",
            "uploaded_at",
        ]
        read_only_fields = ["id", "uploaded_at"]

    def validate_file(self, value):
        allowed_extensions = [".pdf", ".jpg", ".jpeg", ".png"]

        import os

        extension = os.path.splitext(value.name)[1].lower()

        if extension not in allowed_extensions:
            raise serializers.ValidationError(
                "Only PDF, JPG, JPEG and PNG files are allowed."
            )

        if value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError(
                "File size must not exceed 5 MB."
            )

        return value

