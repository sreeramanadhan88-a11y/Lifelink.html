from django.urls import path
from .views import HospitalProfileView

urlpatterns = [
    path(
        "profile/",
        HospitalProfileView.as_view(),
        name="hospital-profile"
    ),
]