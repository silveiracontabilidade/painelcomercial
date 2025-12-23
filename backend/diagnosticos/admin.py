from django.contrib import admin

from .models import Diagnostico, DiagnosticoDetalhe


class DiagnosticoDetalheInline(admin.TabularInline):
    model = DiagnosticoDetalhe
    extra = 0


@admin.register(Diagnostico)
class DiagnosticoAdmin(admin.ModelAdmin):
    list_display = ('id', 'empresa', 'cod_proposta', 'data_diagnostico', 'responsavel')
    search_fields = ('cod_proposta', 'empresa__nome_empresa', 'cnpj')
    inlines = [DiagnosticoDetalheInline]


@admin.register(DiagnosticoDetalhe)
class DiagnosticoDetalheAdmin(admin.ModelAdmin):
    list_display = ('diagnostico', 'item', 'maturidade')
    search_fields = ('diagnostico__cod_proposta',)
