from django.contrib import admin
from django.urls import include, path
from rest_framework import routers
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from cadastros.views import EmpresaViewSet, ItemDiagnosticoViewSet
from diagnosticos.views import DiagnosticoViewSet, DiagnosticoDetalheViewSet
from usuarios.views import UsuarioViewSet, me_view
from dashboard.views import DashboardView

router = routers.DefaultRouter()
router.register(r'empresas', EmpresaViewSet, basename='empresa')
router.register(r'itens-diagnostico', ItemDiagnosticoViewSet, basename='itemdiagnostico')
router.register(r'diagnosticos', DiagnosticoViewSet, basename='diagnostico')
router.register(r'diagnostico-detalhes', DiagnosticoDetalheViewSet, basename='diagnosticodetalhe')
router.register(r'usuarios', UsuarioViewSet, basename='usuario')
urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/me/', me_view, name='me'),
    path('api/dashboard/', DashboardView.as_view(), name='dashboard'),
    path('api/', include(router.urls)),
]
