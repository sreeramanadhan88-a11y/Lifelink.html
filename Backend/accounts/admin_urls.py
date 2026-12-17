
from django.urls import path

from .admin_views import (
    AdminDashboardView,
    HospitalVerificationView,
    RecipientRequestStatusView,
    AdminHospitalListView,
    AdminRecipientRequestListView,
    AdminDocumentListView,
    AdminDocumentReviewView,
)

urlpatterns = [
    path("dashboard/", AdminDashboardView.as_view(), name="admin-dashboard"),

    path("hospitals/", AdminHospitalListView.as_view(), name="admin-hospitals"),

    path(
        "hospitals/<int:pk>/verification/",
        HospitalVerificationView.as_view(),
        name="hospital-verification"
    ),

    path(
        "recipient-requests/",
        AdminRecipientRequestListView.as_view(),
        name="admin-recipient-requests"
    ),

    path(
        "recipient-requests/<int:pk>/status/",
        RecipientRequestStatusView.as_view(),
        name="recipient-request-status"
    ),
    path(
    "documents/",
    AdminDocumentListView.as_view(),
    name="admin-documents"
),

path(
    "documents/<int:pk>/review/",
    AdminDocumentReviewView.as_view(),
    name="admin-document-review"
),
]
