from collections import defaultdict
from typing import Dict, List

from django.db.models import Case, F, IntegerField, Sum, When

from cadastros.models import ItemDiagnostico
from .models import Diagnostico, DiagnosticoDetalhe


def calcular_pesos(diagnostico: Diagnostico) -> Dict:
    detalhes = diagnostico.detalhes.select_related('item')
    peso_total = 0
    peso_atingido = 0
    por_departamento: Dict[str, Dict[str, float]] = defaultdict(lambda: {'peso_total': 0, 'peso_atingido': 0, 'percentual': 0})

    for detalhe in detalhes:
        peso = detalhe.item.peso
        depto = detalhe.item.departamento
        peso_total += peso
        por_departamento[depto]['peso_total'] += peso
        if detalhe.maturidade:
            peso_atingido += peso
            por_departamento[depto]['peso_atingido'] += peso

    percentual_geral = round((peso_atingido / peso_total * 100), 2) if peso_total else 0
    for depto, valores in por_departamento.items():
        if valores['peso_total']:
            valores['percentual'] = round(valores['peso_atingido'] / valores['peso_total'] * 100, 2)

    return {
        'peso_total': peso_total,
        'peso_atingido': peso_atingido,
        'percentual_geral': percentual_geral,
        'por_departamento': dict(por_departamento),
    }


def gerar_relatorio(diagnostico: Diagnostico) -> Dict:
    pesos = calcular_pesos(diagnostico)
    detalhes = [
        {
            'item': detalhe.item.cod_item,
            'departamento': detalhe.item.departamento,
            'pergunta': detalhe.item.pergunta,
            'peso': detalhe.item.peso,
            'maturidade': detalhe.maturidade,
        }
        for detalhe in diagnostico.detalhes.select_related('item')
    ]
    return {
        'diagnostico': {
            'id': diagnostico.id,
            'empresa': diagnostico.empresa.nome_empresa,
            'cnpj': diagnostico.cnpj,
            'codigo_cliente': diagnostico.codigo_cliente,
            'cod_proposta': diagnostico.cod_proposta,
            'data_diagnostico': diagnostico.data_diagnostico,
            'responsavel': diagnostico.responsavel.nome if hasattr(diagnostico.responsavel, 'nome') else diagnostico.responsavel.username,
        },
        'pesos': pesos,
        'detalhes': detalhes,
    }


def indicadores_globais() -> Dict:
    totais = DiagnosticoDetalhe.objects.aggregate(
        peso_total=Sum('item__peso'),
        peso_atingido=Sum(
            Case(
                When(maturidade=True, then=F('item__peso')),
                default=0,
                output_field=IntegerField(),
            )
        ),
    )
    total = totais.get('peso_total') or 0
    atingido = totais.get('peso_atingido') or 0
    percentual_geral = round((atingido / total * 100), 2) if total else 0

    por_departamento = (
        DiagnosticoDetalhe.objects.values('item__departamento')
        .annotate(
            peso_total=Sum('item__peso'),
            peso_atingido=Sum(
                Case(
                    When(maturidade=True, then=F('item__peso')),
                    default=0,
                    output_field=IntegerField(),
                )
            ),
        )
        .order_by('item__departamento')
    )

    maturidade_departamento: List[Dict] = []
    for linha in por_departamento:
        peso_total_depto = linha['peso_total'] or 0
        peso_atingido_depto = linha['peso_atingido'] or 0
        percentual = round((peso_atingido_depto / peso_total_depto * 100), 2) if peso_total_depto else 0
        maturidade_departamento.append(
            {
                'departamento': linha['item__departamento'],
                'peso_total': peso_total_depto,
                'peso_atingido': peso_atingido_depto,
                'percentual': percentual,
            }
        )

    return {
        'peso_total': total,
        'peso_atingido': atingido,
        'percentual_geral': percentual_geral,
        'maturidade_departamento': maturidade_departamento,
    }
