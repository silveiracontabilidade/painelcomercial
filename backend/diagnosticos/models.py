from django.conf import settings
from django.db import models

from cadastros.models import Empresa, ItemDiagnostico


class Diagnostico(models.Model):
    empresa = models.ForeignKey(Empresa, on_delete=models.PROTECT, related_name='diagnosticos')
    cod_proposta = models.CharField(max_length=100)
    cnpj = models.CharField(max_length=18)
    codigo_cliente = models.CharField(max_length=100, blank=True, null=True)
    data_diagnostico = models.DateField()
    responsavel = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='diagnosticos')
    criado_em = models.DateTimeField(auto_now_add=True)
    atualizado_em = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-data_diagnostico', '-id']

    def __str__(self):
        return f'Diagnóstico {self.id} - {self.empresa.nome_empresa}'


class DiagnosticoDetalhe(models.Model):
    diagnostico = models.ForeignKey(Diagnostico, related_name='detalhes', on_delete=models.CASCADE)
    item = models.ForeignKey(ItemDiagnostico, related_name='detalhes', on_delete=models.PROTECT)
    cnpj = models.CharField(max_length=18)
    maturidade = models.BooleanField(default=False)
    criado_em = models.DateTimeField(auto_now_add=True)
    atualizado_em = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('diagnostico', 'item')
        ordering = ['diagnostico_id', 'item_id']

    def __str__(self):
        return f'Diagnóstico {self.diagnostico_id} - Item {self.item_id}'
