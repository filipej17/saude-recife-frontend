from django.urls import path

from . import views


urlpatterns = [
    path("profissional/", views.pagina_profissional, name="profissional"),
    path(
        "horarios/<int:disponibilidade_id>/desativar/",
        views.desativar_horario,
        name="desativar_horario",
    ),
]
