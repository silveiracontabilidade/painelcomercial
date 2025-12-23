from typing import Any, Dict, List

from rest_framework import serializers

from cadastros.models import Empresa, ItemDiagnostico
from cadastros.serializers import EmpresaSerializer
from usuarios.models import Usuario
from usuarios.serializers import UsuarioSerializer
from .models import Diagnostico, DiagnosticoDetalhe
from .services import gerar_relatorio


class DiagnosticoDetalheSerializer(serializers.ModelSerializer):
    cod_item = serializers.PrimaryKeyRelatedField(source='item', queryset=ItemDiagnostico.objects.all())
    departamento = serializers.CharField(source='item.departamento', read_only=True)
    pergunta = serializers.CharField(source='item.pergunta', read_only=True)
    peso = serializers.IntegerField(source='item.peso', read_only=True)

    class Meta:
        model = DiagnosticoDetalhe
        fields = ['id', 'cnpj', 'cod_item', 'departamento', 'pergunta', 'peso', 'maturidade']
        read_only_fields = ['id', 'departamento', 'pergunta', 'peso']


class DiagnosticoSerializer(serializers.ModelSerializer):
    empresa_id = serializers.PrimaryKeyRelatedField(source='empresa', queryset=Empresa.objects.all())
    responsavel_id = serializers.PrimaryKeyRelatedField(source='responsavel', queryset=Usuario.objects.all())
    empresa = EmpresaSerializer(read_only=True)
    responsavel = UsuarioSerializer(read_only=True)
    detalhes = DiagnosticoDetalheSerializer(many=True, required=False)

    class Meta:
        model = Diagnostico
        fields = [
            'id',
            'empresa_id',
            'empresa',
            'cod_proposta',
            'cnpj',
            'codigo_cliente',
            'data_diagnostico',
            'responsavel_id',
            'responsavel',
            'detalhes',
            'criado_em',
            'atualizado_em',
        ]
        read_only_fields = ['id', 'criado_em', 'atualizado_em']

    def validate(self, attrs):
        empresa: Empresa = attrs.get('empresa', getattr(self.instance, 'empresa', None))
        cnpj = attrs.get('cnpj', getattr(self.instance, 'cnpj', None))
        codigo_cliente = attrs.get('codigo_cliente', getattr(self.instance, 'codigo_cliente', None))
        if empresa:
            if cnpj and cnpj != empresa.cnpj:
                raise serializers.ValidationError('CNPJ do diagnóstico deve corresponder ao da empresa.')
            if empresa.cliente and not codigo_cliente:
                raise serializers.ValidationError('codigo_cliente é obrigatório para empresas clientes.')
        return attrs

    def create(self, validated_data: Dict[str, Any]) -> Diagnostico:
        detalhes_data: List[Dict[str, Any]] = validated_data.pop('detalhes', [])
        diagnostico = Diagnostico.objects.create(**validated_data)
        self._persist_details(diagnostico, detalhes_data)
        return diagnostico

    def update(self, instance: Diagnostico, validated_data: Dict[str, Any]) -> Diagnostico:
        detalhes_data: List[Dict[str, Any]] = validated_data.pop('detalhes', [])
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if detalhes_data:
            instance.detalhes.all().delete()
            self._persist_details(instance, detalhes_data)
        return instance

    def _persist_details(self, diagnostico: Diagnostico, detalhes_data: List[Dict[str, Any]]) -> None:
        detalhe_objs = []
        for detalhe in detalhes_data:
            item = detalhe['item']
            detalhe_objs.append(
                DiagnosticoDetalhe(
                    diagnostico=diagnostico,
                    item=item,
                    cnpj=detalhe.get('cnpj') or diagnostico.cnpj,
                    maturidade=detalhe.get('maturidade', False),
                )
            )
        if detalhe_objs:
            DiagnosticoDetalhe.objects.bulk_create(detalhe_objs)


class DiagnosticoRelatorioSerializer(serializers.Serializer):
    diagnostico = serializers.JSONField()
    pesos = serializers.JSONField()
    detalhes = serializers.JSONField()

    @staticmethod
    def build(diagnostico: Diagnostico):
        return gerar_relatorio(diagnostico)
