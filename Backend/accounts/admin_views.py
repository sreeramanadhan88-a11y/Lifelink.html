
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import User
from .permissions import IsAdminUserRole

from hospitals.models import HospitalProfile
from recipients.models import RecipientRequest
from recipients.models import RecipientDocument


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


class AdminHospitalListView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        hospitals = HospitalProfile.objects.select_related("user").all()

        data = [
            {
                "id": hospital.id,
                "username": hospital.user.username,
                "hospital_name": hospital.hospital_name,
                "registration_number": hospital.registration_number,
                "phone_number": hospital.phone_number,
                "email": hospital.email,
                "city": hospital.city,
                "address": hospital.address,
                "verification_status": hospital.verification_status,
            }
            for hospital in hospitals
        ]

        return Response(data)


class AdminRecipientRequestListView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        requests = RecipientRequest.objects.select_related(
            "recipient",
            "recipient__user"
        ).all().order_by("-created_at")

        data = [
            {
                "id": item.id,
                "username": item.recipient.user.username,
                "organ_required": item.organ_required,
                "city": item.recipient.city,
                "phone_number": item.recipient.phone_number,
                "notes": item.notes,
                "status": item.status,
                "created_at": item.created_at,
            }
            for item in requests
        ]

        return Response(data)
    
class AdminUserListView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        users = User.objects.all().order_by("-date_joined")

        data = [
            {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "role": user.role,
                "date_joined": user.date_joined,
                "is_active": user.is_active,
            }
            for user in users
        ]

        return Response(data)

class AdminHospitalListView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        hospitals = HospitalProfile.objects.select_related("user").all()

        data = [
            {
                "id": hospital.id,
                "username": hospital.user.username,
                "hospital_name": hospital.hospital_name,
                "registration_number": hospital.registration_number,
                "phone_number": hospital.phone_number,
                "email": hospital.email,
                "city": hospital.city,
                "address": hospital.address,
                "verification_status": hospital.verification_status,
            }
            for hospital in hospitals
        ]

        return Response(data)


class AdminRecipientRequestListView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        requests = RecipientRequest.objects.select_related(
            "recipient",
            "recipient__user"
        ).all().order_by("-created_at")

        data = [
            {
                "id": item.id,
                "username": item.recipient.user.username,
                "organ_required": item.organ_required,
                "city": item.recipient.city,
                "phone_number": item.recipient.phone_number,
                "notes": item.notes,
                "status": item.status,
                "created_at": item.created_at,
            }
            for item in requests
        ]

        return Response(data)


class AdminDocumentListView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        documents = RecipientDocument.objects.select_related(
            "recipient",
            "recipient__user"
        ).all().order_by("-uploaded_at")

        data = []

        for document in documents:
            file_url = request.build_absolute_uri(
                document.file.url
            ) if document.file else None

            data.append({
                "id": document.id,
                "username": document.recipient.user.username,
                "title": document.title,
                "file_url": file_url,
                "review_status": document.review_status,
                "admin_notes": document.admin_notes,
                "uploaded_at": document.uploaded_at,
            })

        return Response(data)


class AdminDocumentReviewView(APIView):
    permission_classes = [IsAdminUserRole]

    def patch(self, request, pk):
        document = get_object_or_404(
            RecipientDocument,
            pk=pk
        )

        new_status = request.data.get("review_status")
        admin_notes = request.data.get("admin_notes", "")

        allowed_statuses = [
            RecipientDocument.ReviewStatus.REVIEWED,
            RecipientDocument.ReviewStatus.REJECTED,
        ]

        if new_status not in allowed_statuses:
            return Response(
                {
                    "error": "Status must be REVIEWED or REJECTED."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        document.review_status = new_status
        document.admin_notes = admin_notes

        document.save(
            update_fields=["review_status", "admin_notes"]
        )

        return Response({
            "message": "Document review updated.",
            "document_id": document.id,
            "review_status": document.review_status,
            "admin_notes": document.admin_notes,
        })

