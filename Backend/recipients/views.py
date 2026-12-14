from django.shortcuts import get_object_or_404

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from .models import RecipientProfile
from .serializers import RecipientProfileSerializer
from rest_framework.parsers import MultiPartParser, FormParser
from .models import RecipientDocument
from .serializers import RecipientDocumentSerializer


class RecipientProfileView(generics.RetrieveUpdateAPIView):

    serializer_class = RecipientProfileSerializer
    permission_classes = [IsAuthenticated]

    def check_recipient(self):
        if self.request.user.role != "RECIPIENT":
            raise PermissionDenied(
                "Only recipients can access this profile."
            )

    def get_object(self):
        self.check_recipient()

        return get_object_or_404(
            RecipientProfile,
            user=self.request.user
        )

    def post(self, request, *args, **kwargs):
        self.check_recipient()

        if RecipientProfile.objects.filter(
            user=request.user
        ).exists():
            return Response(
                {"message": "Recipient profile already exists."},
                status=400
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)

        return Response(serializer.data, status=201)


from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import JSONParser

from .models import RecipientProfile, RecipientRequest
from .serializers import RecipientRequestSerializer


class RecipientRequestListCreateView(generics.ListCreateAPIView):

    serializer_class = RecipientRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role != "RECIPIENT":
            raise PermissionDenied(
                "Only recipients can view their requests."
            )

        return RecipientRequest.objects.filter(
            recipient__user=self.request.user
        ).order_by("-created_at")

    def perform_create(self, serializer):
        if self.request.user.role != "RECIPIENT":
            raise PermissionDenied(
                "Only recipients can create requests."
            )

        try:
            profile = self.request.user.recipient_profile
        except RecipientProfile.DoesNotExist:
            raise PermissionDenied(
                "Please create your recipient profile first."
            )

        serializer.save(recipient=profile)


class RecipientDocumentListCreateView(generics.ListCreateAPIView):

    serializer_class = RecipientDocumentSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        if self.request.user.role != "RECIPIENT":
            raise PermissionDenied(
                "Only recipients can access documents."
            )

        return RecipientDocument.objects.filter(
            recipient__user=self.request.user
        ).order_by("-uploaded_at")

    def perform_create(self, serializer):
        if self.request.user.role != "RECIPIENT":
            raise PermissionDenied(
                "Only recipients can upload documents."
            )

        try:
            profile = self.request.user.recipient_profile
        except RecipientProfile.DoesNotExist:
            raise PermissionDenied(
                "Please create your recipient profile first."
            )

        serializer.save(recipient=profile)

