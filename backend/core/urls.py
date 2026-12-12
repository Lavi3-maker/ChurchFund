from .views import (
    mpesa_validation,
    mpesa_confirmation
)
from django.urls import path
from rest_framework.routers import DefaultRouter
from rest_framework.authtoken.views import obtain_auth_token

from .views import (
    UserViewSet,
    IncomeViewSet,
    MpesaTransactionViewSet,
    DevelopmentProjectViewSet,
    ProjectAllocationViewSet,
    ExpenditureViewSet,
    SupplierViewSet,
    CurrentUserView
)

# Create the API router
router = DefaultRouter()

# Register API endpoints
router.register('users', UserViewSet)
router.register('income', IncomeViewSet)
router.register('mpesa-transactions', MpesaTransactionViewSet)
router.register('projects', DevelopmentProjectViewSet)
router.register('allocations', ProjectAllocationViewSet)
router.register('expenditure', ExpenditureViewSet)
router.register('suppliers', SupplierViewSet)

# URL patterns
urlpatterns = [
    path('token/', obtain_auth_token, name='api_token_auth'),
    path('me/', CurrentUserView.as_view(), name='current_user'),
    path('payments/validate/', mpesa_validation, name='mpesa_validation'),
    path('payments/confirm/', mpesa_confirmation, name='mpesa_confirmation'),
] + router.urls