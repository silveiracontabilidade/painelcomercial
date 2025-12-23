from datetime import date, timedelta

from django.db.models import Count
from django.db.models.functions import TruncMonth
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from cadastros.models import Empresa
from diagnosticos.models import Diagnostico
from diagnosticos.services import indicadores_globais


class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        data = {
            'diagnosticos_por_periodo': self._diagnosticos_por_periodo(),
            'maturidade': indicadores_globais(),
            'diagnosticos_por_usuario': self._diagnosticos_por_usuario(),
            'clientes_vs_nao_clientes': self._clientes_vs_nao_clientes(),
        }
        return Response(data)

    def _diagnosticos_por_periodo(self):
        inicio = date.today() - timedelta(days=180)
        qs = (
            Diagnostico.objects.filter(data_diagnostico__gte=inicio)
            .annotate(mes=TruncMonth('data_diagnostico'))
            .values('mes')
            .annotate(total=Count('id'))
            .order_by('mes')
        )
        return [{'mes': item['mes'], 'total': item['total']} for item in qs]

    def _diagnosticos_por_usuario(self):
        qs = (
            Diagnostico.objects.values('responsavel__nome', 'responsavel__username')
            .annotate(total=Count('id'))
            .order_by('-total')
        )
        return [
            {
                'usuario': item['responsavel__nome'] or item['responsavel__username'],
                'total': item['total'],
            }
            for item in qs
        ]

    def _clientes_vs_nao_clientes(self):
        total_clientes = Empresa.objects.filter(cliente=True).count()
        total_nao_clientes = Empresa.objects.filter(cliente=False).count()
        return {
            'clientes': total_clientes,
            'nao_clientes': total_nao_clientes,
        }
