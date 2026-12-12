
from django.db import models
from django.conf import settings
from django.contrib.auth.models import AbstractUser
from django.core.validators import MinValueValidator
from django.core.exceptions import ValidationError
from decimal import Decimal


# 1. USER MODEL
class User(AbstractUser):

    ROLE_CHOICES = [
        ('ADMIN', 'Finance Administrator'),
        ('AUDITOR', 'Church Leadership / Auditor'),
    ]

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='AUDITOR'
    )

    def __str__(self):
        return self.username


# 2. INCOME MODEL
class Income(models.Model):

    CATEGORY_CHOICES = [
        ('OFFERTORY', 'Sunday Offertory'),
        ('TITHE', 'Tithes'),
        ('WINE', 'Wine and Communion Offertory'),
        ('PROJECT-CHAPEL', 'Chapel Development'),
        ('PROJECT-HALL', 'Church Hall Development'),
    ]

    PAYMENT_METHOD_CHOICES = [
        ('MPESA', 'M-Pesa'),
        ('CASH', 'Cash'),
        ('BANK', 'Bank'),
    ]

    STATUS_CHOICES = [
        ('CONFIRMED', 'Confirmed'),
        ('PENDING', 'Pending'),
    ]

    reference = models.CharField(max_length=50, unique=True)
    date_received = models.DateField()
    description = models.CharField(max_length=255)

    category = models.CharField(
        max_length=30,
        choices=CATEGORY_CHOICES
    )

    payment_method = models.CharField(
        max_length=10,
        choices=PAYMENT_METHOD_CHOICES
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))]
    )

    status = models.CharField(
        max_length=15,
        choices=STATUS_CHOICES,
        default='CONFIRMED'
    )

    recorded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='income_records'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.reference} - {self.amount}"


# 3. M-PESA TRANSACTION MODEL
class MpesaTransaction(models.Model):

    STATUS_CHOICES = [
        ('COMPLETED', 'Completed'),
        ('PENDING', 'Pending'),
        ('FAILED', 'Failed'),
        ('UNMATCHED', 'Unmatched'),
    ]

    receipt_number = models.CharField(max_length=50, unique=True)
    phone_number = models.CharField(max_length=20)

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))]
    )

    transaction_date = models.DateTimeField()

    status = models.CharField(
        max_length=15,
        choices=STATUS_CHOICES,
        default='PENDING'
    )

    income = models.OneToOneField(
        Income,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='mpesa_transaction'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.receipt_number


# 4. DEVELOPMENT PROJECT MODEL
class DevelopmentProject(models.Model):

    STATUS_CHOICES = [
        ('ONGOING', 'Ongoing'),
        ('COMPLETED', 'Completed'),
        ('ON_HOLD', 'On Hold'),
    ]

    name = models.CharField(max_length=150, unique=True)
    description = models.TextField(blank=True)

    budget = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))]
    )

    start_date = models.DateField()

    expected_completion_date = models.DateField(
        null=True,
        blank=True
    )

    status = models.CharField(
        max_length=15,
        choices=STATUS_CHOICES,
        default='ONGOING'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


# 5. PROJECT ALLOCATION MODEL
class ProjectAllocation(models.Model):

    project = models.ForeignKey(
        DevelopmentProject,
        on_delete=models.CASCADE,
        related_name='allocations'
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))]
    )

    allocation_date = models.DateField()

    description = models.CharField(
        max_length=255,
        blank=True
    )

    allocated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='project_allocations'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.project.name} - {self.amount}"


# 6. SUPPLIER MODEL
class Supplier(models.Model):

    name = models.CharField(max_length=150)
    contact_person = models.CharField(
        max_length=150,
        blank=True
    )

    phone_number = models.CharField(max_length=20)
    email = models.EmailField(blank=True)
    address = models.CharField(max_length=255, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


# 7. EXPENDITURE MODEL
class Expenditure(models.Model):

    TYPE_CHOICES = [
        ('DEVELOPMENT', 'Development'),
        ('OPERATING', 'Operating'),
    ]

    PAYMENT_METHOD_CHOICES = [
        ('MPESA', 'M-Pesa'),
        ('CASH', 'Cash'),
        ('BANK', 'Bank'),
    ]

    STATUS_CHOICES = [
        ('PAID', 'Paid'),
        ('PENDING', 'Pending'),
    ]

    reference = models.CharField(max_length=50, unique=True)
    description = models.CharField(max_length=255)

    expenditure_type = models.CharField(
        max_length=15,
        choices=TYPE_CHOICES
    )

    category = models.CharField(max_length=100)

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.00'))]
    )

    date_paid = models.DateField(
        null=True,
        blank=True
    )

    payment_method = models.CharField(
        max_length=10,
        choices=PAYMENT_METHOD_CHOICES
    )

    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='PENDING'
    )

    project = models.ForeignKey(
        DevelopmentProject,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='expenditures'
    )

    supplier = models.ForeignKey(
        Supplier,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='expenditures'
    )

    recorded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='expenditures'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def clean(self):

        if self.expenditure_type == 'DEVELOPMENT' and not self.project:
            raise ValidationError(
                'Development expenditure must be linked to a project.'
            )

        if self.expenditure_type == 'OPERATING' and self.project:
            raise ValidationError(
                'Operating expenditure should not be linked to a project.'
            )

        if self.status == 'PAID' and not self.date_paid:
            raise ValidationError(
                'A payment date is required for paid expenditure.'
            )

        if self.status == 'PENDING' and self.date_paid:
            raise ValidationError(
                'Pending expenditure should not have a payment date.'
            )

    def __str__(self):
        return f"{self.reference} - {self.amount}"
