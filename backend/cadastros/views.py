from rest_framework import filters, viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Empresa, ItemDiagnostico
from .serializers import EmpresaSerializer, ItemDiagnosticoSerializer


class EmpresaViewSet(viewsets.ModelViewSet):
    queryset = Empresa.objects.all()
    serializer_class = EmpresaSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['cliente']
    search_fields = ['nome_empresa', 'cnpj', 'codigo_cliente']
    ordering_fields = ['nome_empresa', 'cliente', 'criado_em']


class ItemDiagnosticoViewSet(viewsets.ModelViewSet):
    queryset = ItemDiagnostico.objects.all()
    serializer_class = ItemDiagnosticoSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['departamento', 'peso']
    search_fields = ['departamento', 'pergunta']
    ordering_fields = ['departamento', 'cod_item', 'peso']
