
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import User
from .permissions import IsAdminUserRole

from hospitals.models import HospitalProfile
from recipients.models import RecipientRequest


class AdminDashboardView(APIView):

    permission_classes = [IsAdminUserRole]

    def get(self, request):

        data = {
            "total_users": User.objects.count(),

            "total_donors": User.objects.filter(
                role="DONOR"
            ).count(),

            "total_recipients": User.objects.filter(
                role="RECIPIENT"
            ).count(),

            "total_hospitals": User.objects.filter(
                role="HOSPITAL"
            ).count(),

            "pending_hospitals": HospitalProfile.objects.filter(
                verification_status="PENDING"
            ).count(),

            "verified_hospitals": HospitalProfile.objects.filter(
                verification_status="VERIFIED"
            ).count(),

            "rejected_hospitals": HospitalProfile.objects.filter(
                verification_status="REJECTED"
            ).count(),
        }

        return Response(data)


class HospitalVerificationView(APIView):

    permission_classes = [IsAdminUserRole]

    def patch(self, request, pk):

        hospital = get_object_or_404(
            HospitalProfile,
            pk=pk
        )

        new_status = request.data.get("verification_status")

        allowed_statuses = [
            HospitalProfile.VerificationStatus.VERIFIED,
            HospitalProfile.VerificationStatus.REJECTED,
        ]

        if new_status not in allowed_statuses:
            return Response(
                {
                    "error": "Status must be VERIFIED or REJECTED."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        hospital.verification_status = new_status

        hospital.save(
            update_fields=["verification_status"]
        )

        return Response({
            "message": "Hospital verification status updated.",
            "hospital_id": hospital.id,
            "hospital_name": hospital.hospital_name,
            "verification_status": hospital.verification_status,
        })


class RecipientRequestStatusView(APIView):

    permission_classes = [IsAdminUserRole]

    def patch(self, request, pk):

        recipient_request = get_object_or_404(
            RecipientRequest,
            pk=pk
        )

        new_status = request.data.get("status")

        allowed_statuses = [
            RecipientRequest.Status.UNDER_REVIEW,
            RecipientRequest.Status.APPROVED,
            RecipientRequest.Status.REJECTED,
        ]

        if new_status not in allowed_statuses:
            return Response(
                {
                    "error": "Status must be UNDER_REVIEW, APPROVED or REJECTED."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        recipient_request.status = new_status

        recipient_request.save(
            update_fields=["status", "updated_at"]
        )

        return Response({
            "message": "Recipient request status updated.",
            "request_id": recipient_request.id,
            "organ_required": recipient_request.organ_required,
            "status": recipient_request.status,
        })
