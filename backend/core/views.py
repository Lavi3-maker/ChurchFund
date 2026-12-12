import json
from decimal import Decimal, InvalidOperation
from datetime import datetime

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
from django.db import transaction
from django.utils import timezone
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated, BasePermission
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import (
    User,
    Income,
    MpesaTransaction,
    DevelopmentProject,
    ProjectAllocation,
    Expenditure,
    Supplier
)

from .serializers import (
    UserSerializer,
    IncomeSerializer,
    MpesaTransactionSerializer,
    DevelopmentProjectSerializer,
    ProjectAllocationSerializer,
    ExpenditureSerializer,
    SupplierSerializer
)


# 1. CUSTOM PERMISSION
class IsFinanceAdminOrReadOnly(BasePermission):

    def has_permission(self, request, view):

        if request.method in ['GET', 'HEAD', 'OPTIONS']:
            return True

        return (
            request.user.is_superuser
            or getattr(request.user, 'role', None) == 'ADMIN'
        )


class IsFinanceAdmin(BasePermission):

    def has_permission(self, request, view):

        return (
            request.user.is_superuser
            or getattr(request.user, 'role', None) == 'ADMIN'
        )


# 2. USER VIEWSET
class UserViewSet(viewsets.ModelViewSet):

    queryset = User.objects.all().order_by('username')
    serializer_class = UserSerializer

    permission_classes = [
        IsAuthenticated,
        IsFinanceAdmin
    ]


# 3. INCOME VIEWSET
class IncomeViewSet(viewsets.ModelViewSet):

    queryset = Income.objects.select_related(
        'recorded_by'
    ).all().order_by('-date_received')

    serializer_class = IncomeSerializer

    permission_classes = [
        IsAuthenticated,
        IsFinanceAdminOrReadOnly
    ]

    def perform_create(self, serializer):
        serializer.save(recorded_by=self.request.user)


# 4. MPESA TRANSACTION VIEWSET
class MpesaTransactionViewSet(viewsets.ReadOnlyModelViewSet):

    queryset = MpesaTransaction.objects.select_related(
        'income'
    ).all().order_by('-transaction_date')

    serializer_class = MpesaTransactionSerializer

    permission_classes = [IsAuthenticated]


# 5. DEVELOPMENT PROJECT VIEWSET
class DevelopmentProjectViewSet(viewsets.ModelViewSet):

    queryset = DevelopmentProject.objects.all().order_by('name')

    serializer_class = DevelopmentProjectSerializer

    permission_classes = [
        IsAuthenticated,
        IsFinanceAdminOrReadOnly
    ]


# 6. PROJECT ALLOCATION VIEWSET
class ProjectAllocationViewSet(viewsets.ModelViewSet):

    queryset = ProjectAllocation.objects.select_related(
        'project',
        'allocated_by'
    ).all().order_by('-allocation_date')

    serializer_class = ProjectAllocationSerializer

    permission_classes = [
        IsAuthenticated,
        IsFinanceAdminOrReadOnly
    ]

    def perform_create(self, serializer):
        serializer.save(allocated_by=self.request.user)


# 7. EXPENDITURE VIEWSET
class ExpenditureViewSet(viewsets.ModelViewSet):

    queryset = Expenditure.objects.select_related(
        'project',
        'supplier',
        'recorded_by'
    ).all().order_by('-created_at')

    serializer_class = ExpenditureSerializer

    permission_classes = [
        IsAuthenticated,
        IsFinanceAdminOrReadOnly
    ]

    def perform_create(self, serializer):
        serializer.save(recorded_by=self.request.user)


# 8. SUPPLIER VIEWSET
class SupplierViewSet(viewsets.ModelViewSet):

    queryset = Supplier.objects.all().order_by('name')

    serializer_class = SupplierSerializer

    permission_classes = [
        IsAuthenticated,
        IsFinanceAdminOrReadOnly
    ]

class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


@csrf_exempt
@require_POST
def mpesa_validation(request):
    """
    Receives C2B validation requests from Safaricom.
    For our prototype, we accept incoming payments
    and categorise them during confirmation.
    """
    return JsonResponse({
        "ResultCode": 0,
        "ResultDesc": "Accepted"
    })


@csrf_exempt
@require_POST
def mpesa_confirmation(request):
    """
    Receives completed C2B payments from Safaricom.
    Creates one Income record and one linked M-Pesa transaction.
    """

    try:
        data = json.loads(request.body)

        receipt = data.get('TransID')
        account_reference = (
            data.get('BillRefNumber') or ''
        ).strip().upper()

        phone = data.get('MSISDN', '')
        amount = Decimal(str(data.get('TransAmount')))

        transaction_time = datetime.strptime(
            data.get('TransTime'),
            '%Y%m%d%H%M%S'
        )

        transaction_time = timezone.make_aware(
            transaction_time,
            timezone.get_current_timezone()
        )

        if not receipt or amount <= 0:
            raise ValueError("Invalid payment details.")

        categories = {
            'OFFERTORY': 'OFFERTORY',
            'TITHE': 'TITHE',
            'WINE': 'WINE',
            'PROJECT-CHAPEL': 'PROJECT-CHAPEL',
            'PROJECT-HALL': 'PROJECT-HALL',
        }

        category = categories.get(account_reference)

        with transaction.atomic():

            # Check whether this M-Pesa receipt was already processed.
            existing_transaction = MpesaTransaction.objects.filter(
                receipt_number=receipt
            ).first()

            if existing_transaction:
                return JsonResponse({
                    "ResultCode": 0,
                    "ResultDesc": "Already processed"
                })

            income = None

            if category:
                income, created = Income.objects.get_or_create(
                    reference=f'MPESA-{receipt}',
                    defaults={
                        'date_received': transaction_time.date(),
                        'description': f'M-Pesa payment - {account_reference}',
                        'category': category,
                        'payment_method': 'MPESA',
                        'amount': amount,
                        'status': 'CONFIRMED',
                    }
                )

                # If an Income record already exists, verify that it
                # belongs to this payment before linking it.
                if (
                    income.amount != amount
                    or income.category != category
                    or income.date_received != transaction_time.date()
                    or income.payment_method != 'MPESA'
                ):
                    raise ValueError(
                        "Existing Income record does not match this payment."
                    )

            # Create the M-Pesa transaction and link it to the Income.
            MpesaTransaction.objects.create(
                receipt_number=receipt,
                phone_number=phone,
                amount=amount,
                transaction_date=transaction_time,
                status='COMPLETED' if income else 'UNMATCHED',
                income=income
            )

        return JsonResponse({
            "ResultCode": 0,
            "ResultDesc": "Accepted"
        })

    except (
        ValueError,
        TypeError,
        KeyError,
        InvalidOperation,
        json.JSONDecodeError
    ):
        return JsonResponse({
            "ResultCode": 1,
            "ResultDesc": "Invalid transaction details"
        }, status=400)