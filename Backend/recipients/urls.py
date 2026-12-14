from django.urls import path
from .views import RecipientProfileView
from .views import RecipientRequestListCreateView
from .views import RecipientDocumentListCreateView


urlpatterns = [
    path(
        "profile/",
        RecipientProfileView.as_view(),
        name="recipient-profile"
    ),
    path(
        "requests/",
        RecipientRequestListCreateView.as_view(),
        name="recipient-requests"
    ),

    path(
    "documents/",
    RecipientDocumentListCreateView.as_view(),
    name="recipient-documents"
),
]