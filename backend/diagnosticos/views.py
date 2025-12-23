from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Diagnostico, DiagnosticoDetalhe
from .serializers import DiagnosticoDetalheSerializer, DiagnosticoRelatorioSerializer, DiagnosticoSerializer
from .services import gerar_relatorio


class DiagnosticoViewSet(viewsets.ModelViewSet):
    queryset = Diagnostico.objects.select_related('empresa', 'responsavel').prefetch_related('detalhes__item')
    serializer_class = DiagnosticoSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['empresa_id', 'responsavel_id', 'data_diagnostico', 'cnpj', 'codigo_cliente']
    search_fields = ['cod_proposta', 'cnpj', 'codigo_cliente', 'empresa__nome_empresa', 'responsavel__nome']
    ordering_fields = ['data_diagnostico', 'criado_em']

    @action(detail=True, methods=['get'])
    def relatorio(self, request, pk=None):
        diagnostico = self.get_object()
        data = DiagnosticoRelatorioSerializer.build(diagnostico)
        return Response(data)


class DiagnosticoDetalheViewSet(viewsets.ModelViewSet):
    queryset = DiagnosticoDetalhe.objects.select_related('diagnostico', 'item')
    serializer_class = DiagnosticoDetalheSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter, filters.SearchFilter]
    filterset_fields = ['diagnostico_id', 'item_id', 'maturidade']
    search_fields = ['cnpj', 'diagnostico__cod_proposta']
    ordering_fields = ['diagnostico_id', 'item_id', 'criado_em']
