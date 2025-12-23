from django.db import models


class Empresa(models.Model):
    nome_empresa = models.CharField(max_length=255)
    cliente = models.BooleanField(default=False)
    cnpj = models.CharField(max_length=18, unique=True)
    codigo_cliente = models.CharField(max_length=100, null=True, blank=True)
    criado_em = models.DateTimeField(auto_now_add=True)
    atualizado_em = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['nome_empresa']

    def __str__(self):
        return f'{self.nome_empresa} ({self.cnpj})'


class ItemDiagnostico(models.Model):
    cod_item = models.AutoField(primary_key=True)
    departamento = models.CharField(max_length=100)
    pergunta = models.TextField()
    peso = models.PositiveIntegerField()
    criado_em = models.DateTimeField(auto_now_add=True)
    atualizado_em = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['departamento', 'cod_item']

    def __str__(self):
        return f'{self.departamento} #{self.cod_item}'
