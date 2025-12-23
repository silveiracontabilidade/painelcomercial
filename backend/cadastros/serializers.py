from rest_framework import serializers

from .models import Empresa, ItemDiagnostico


class EmpresaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Empresa
        fields = [
            'id',
            'nome_empresa',
            'cliente',
            'cnpj',
            'codigo_cliente',
            'criado_em',
            'atualizado_em',
        ]

    def validate(self, attrs):
        cliente = attrs.get('cliente', getattr(self.instance, 'cliente', False))
        codigo = attrs.get('codigo_cliente', getattr(self.instance, 'codigo_cliente', None))
        if cliente and not codigo:
            raise serializers.ValidationError('codigo_cliente é obrigatório quando cliente é verdadeiro.')
        return attrs


class ItemDiagnosticoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ItemDiagnostico
        fields = [
            'cod_item',
            'departamento',
            'pergunta',
            'peso',
            'criado_em',
            'atualizado_em',
        ]
