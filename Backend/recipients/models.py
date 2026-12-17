from django.db import models
from django.conf import settings


class RecipientProfile(models.Model):

    class OrganChoice(models.TextChoices):
        KIDNEY = "KIDNEY", "Kidney"
        LIVER = "LIVER", "Liver"
        HEART = "HEART", "Heart"
        LUNGS = "LUNGS", "Lungs"
        PANCREAS = "PANCREAS", "Pancreas"
        OTHER = "OTHER", "Other"

    class RequestStatus(models.TextChoices):
        PENDING = "PENDING", "Pending"
        UNDER_REVIEW = "UNDER_REVIEW", "Under Review"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="recipient_profile"
    )

    phone_number = models.CharField(max_length=15, blank=True)
    city = models.CharField(max_length=100, blank=True)

    organ_required = models.CharField(
        max_length=20,
        choices=OrganChoice.choices
    )

    request_status = models.CharField(
        max_length=20,
        choices=RequestStatus.choices,
        default=RequestStatus.PENDING
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.organ_required}"


class RecipientRequest(models.Model):

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        UNDER_REVIEW = "UNDER_REVIEW", "Under Review"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"

    recipient = models.ForeignKey(
        RecipientProfile,
        on_delete=models.CASCADE,
        related_name="requests"
    )

    organ_required = models.CharField(
        max_length=20,
        choices=RecipientProfile.OrganChoice.choices
    )

    notes = models.TextField(blank=True)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.recipient.user.username} - {self.organ_required}"


class RecipientDocument(models.Model):

    recipient = models.ForeignKey(
        RecipientProfile,
        on_delete=models.CASCADE,
        related_name="documents"
    )

    title = models.CharField(max_length=150)

    file = models.FileField(
        upload_to="recipient_documents/"
    )

    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.recipient.user.username} - {self.title}"


class RecipientDocument(models.Model):

    class ReviewStatus(models.TextChoices):
        PENDING = "PENDING", "Pending"
        REVIEWED = "REVIEWED", "Reviewed"
        REJECTED = "REJECTED", "Rejected"

    recipient = models.ForeignKey(
        RecipientProfile,
        on_delete=models.CASCADE,
        related_name="documents"
    )

    title = models.CharField(max_length=150)

    file = models.FileField(
        upload_to="recipient_documents/"
    )

    review_status = models.CharField(
        max_length=20,
        choices=ReviewStatus.choices,
        default=ReviewStatus.PENDING
    )

    admin_notes = models.TextField(blank=True)

    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.recipient.user.username} - {self.title}"

