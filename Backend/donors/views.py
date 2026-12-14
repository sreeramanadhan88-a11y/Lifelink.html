
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied, NotFound
from rest_framework.response import Response

from .models import DonorProfile
from .serializers import DonorProfileSerializer


class DonorProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = DonorProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        if self.request.user.role != "DONOR":
            raise PermissionDenied(
                "Only donors can access this profile."
            )

        try:
            return DonorProfile.objects.get(user=self.request.user)
        except DonorProfile.DoesNotExist:
            raise NotFound("Donor profile not found. Please create your profile.")

    def post(self, request, *args, **kwargs):
        if request.user.role != "DONOR":
            raise PermissionDenied(
                "Only donors can create a profile."
            )

        if DonorProfile.objects.filter(user=request.user).exists():
            return Response(
                {"message": "Donor profile already exists."},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )
