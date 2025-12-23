from django.contrib import admin

from .models import Usuario


@admin.register(Usuario)
class UsuarioAdmin(admin.ModelAdmin):
    list_display = ('id', 'nome', 'username', 'email', 'is_active', 'is_staff')
    search_fields = ('nome', 'username', 'email')
