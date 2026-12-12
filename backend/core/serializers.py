
from rest_framework import serializers
from .models import (
    User,
    Income,
    MpesaTransaction,
    DevelopmentProject,
    ProjectAllocation,
    Expenditure,
    Supplier
)


# 1. USER SERIALIZER
class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'role',
            'is_superuser',
        ]
        read_only_fields = ['id', 'is_superuser']


# 2. INCOME SERIALIZER
class IncomeSerializer(serializers.ModelSerializer):

    recorded_by_name = serializers.CharField(
        source='recorded_by.username',
        read_only=True
    )

    class Meta:
        model = Income
        fields = '__all__'
        read_only_fields = ['created_at', 'recorded_by']


# 3. MPESA TRANSACTION SERIALIZER
class MpesaTransactionSerializer(serializers.ModelSerializer):

    income_reference = serializers.CharField(
        source='income.reference',
        read_only=True
    )

    class Meta:
        model = MpesaTransaction
        fields = '__all__'


# 4. DEVELOPMENT PROJECT SERIALIZER
class DevelopmentProjectSerializer(serializers.ModelSerializer):

    class Meta:
        model = DevelopmentProject
        fields = '__all__'


# 5. PROJECT ALLOCATION SERIALIZER
class ProjectAllocationSerializer(serializers.ModelSerializer):

    project_name = serializers.CharField(
        source='project.name',
        read_only=True
    )

    class Meta:
        model = ProjectAllocation
        fields = '__all__'
        read_only_fields = ['created_at', 'allocated_by']


# 6. SUPPLIER SERIALIZER
class SupplierSerializer(serializers.ModelSerializer):

    class Meta:
        model = Supplier
        fields = '__all__'


# 7. EXPENDITURE SERIALIZER
class ExpenditureSerializer(serializers.ModelSerializer):

    project_name = serializers.CharField(
        source='project.name',
        read_only=True
    )

    supplier_name = serializers.CharField(
        source='supplier.name',
        read_only=True
    )

    class Meta:
        model = Expenditure
        fields = '__all__'
        read_only_fields = ['created_at', 'recorded_by']

    def validate(self, data):

        expenditure_type = data.get(
            'expenditure_type',
            getattr(self.instance, 'expenditure_type', None)
        )

        project = data.get(
            'project',
            getattr(self.instance, 'project', None)
        )

        status = data.get(
            'status',
            getattr(self.instance, 'status', 'PENDING')
        )

        date_paid = data.get(
            'date_paid',
            getattr(self.instance, 'date_paid', None)
        )

        if expenditure_type == 'DEVELOPMENT' and not project:
            raise serializers.ValidationError(
                'Development expenditure must be linked to a project.'
            )

        if expenditure_type == 'OPERATING' and project:
            raise serializers.ValidationError(
                'Operating expenditure should not be linked to a project.'
            )

        if status == 'PAID' and not date_paid:
            raise serializers.ValidationError(
                'A payment date is required for paid expenditure.'
            )

        if status == 'PENDING' and date_paid:
            raise serializers.ValidationError(
                'Pending expenditure should not have a payment date.'
            )

        return data
