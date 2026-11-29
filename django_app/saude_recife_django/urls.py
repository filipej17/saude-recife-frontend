from django.urls import include, path

from profissional import views


urlpatterns = [
    path("", views.inicio, name="inicio"),
    path("", include("profissional.urls")),
]
