from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import (
    User, 
    Income,
    MpesaTransaction,
    DevelopmentProject,
    ProjectAllocation,
    Expenditure,
    Supplier
)

admin.site.register(User, UserAdmin)
admin.site.register(Income)
admin.site.register(MpesaTransaction)
admin.site.register(DevelopmentProject)
admin.site.register(ProjectAllocation)
admin.site.register(Expenditure)
admin.site.register(Supplier)