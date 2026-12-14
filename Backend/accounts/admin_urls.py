
from django.urls import path

from .admin_views import (
    AdminDashboardView,
    HospitalVerificationView,
    RecipientRequestStatusView,
)

urlpatterns = [
    # Admin Dashboard
    path(
        "dashboard/",
        AdminDashboardView.as_view(),
        name="admin-dashboard"
    ),

    # Hospital Verification
    path(
        "hospitals/<int:pk>/verification/",
        HospitalVerificationView.as_view(),
        name="hospital-verification"
    ),

    # Recipient Request Status Update
    path(
        "recipient-requests/<int:pk>/status/",
        RecipientRequestStatusView.as_view(),
        name="recipient-request-status"
    ),
]
