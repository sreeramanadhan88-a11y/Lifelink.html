from django.shortcuts import get_object_or_404

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from .models import HospitalProfile
from .serializers import HospitalProfileSerializer


class HospitalProfileView(generics.RetrieveUpdateAPIView):

    serializer_class = HospitalProfileSerializer
    permission_classes = [IsAuthenticated]

    def check_hospital(self):
        if self.request.user.role != "HOSPITAL":
            raise PermissionDenied(
                "Only hospital accounts can access this profile."
            )

    def get_object(self):
        self.check_hospital()

        return get_object_or_404(
            HospitalProfile,
            user=self.request.user
        )

    def post(self, request, *args, **kwargs):
        self.check_hospital()

        if HospitalProfile.objects.filter(
            user=request.user
        ).exists():
            return Response(
                {"message": "Hospital profile already exists."},
                status=400
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)

        return Response(serializer.data, status=201)