from django.contrib import admin

from .models import Empresa, ItemDiagnostico


@admin.register(Empresa)
class EmpresaAdmin(admin.ModelAdmin):
    list_display = ('nome_empresa', 'cnpj', 'cliente', 'codigo_cliente')
    search_fields = ('nome_empresa', 'cnpj', 'codigo_cliente')


@admin.register(ItemDiagnostico)
class ItemDiagnosticoAdmin(admin.ModelAdmin):
    list_display = ('cod_item', 'departamento', 'peso')
    search_fields = ('departamento',)
