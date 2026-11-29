from django.contrib import messages
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_POST

from .forms import DisponibilidadeForm
from .models import Disponibilidade


def inicio(request):
    return redirect("profissional")


@never_cache
def pagina_profissional(request):
    if request.method == "POST":
        form = DisponibilidadeForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, "Horario cadastrado no banco de dados.")
            return redirect(f"{reverse('profissional')}?aba=agenda")
        aba_inicial = "horarios"
    else:
        form = DisponibilidadeForm()
        aba_inicial = request.GET.get("aba", "agenda")
        if aba_inicial not in ("agenda", "horarios"):
            aba_inicial = "agenda"

    return render(
        request,
        "profissional/pagina.html",
        {
            "form": form,
            "horarios": Disponibilidade.objects.all(),
            "aba_inicial": aba_inicial,
        },
    )


@require_POST
def desativar_horario(request, disponibilidade_id):
    horario = get_object_or_404(
        Disponibilidade,
        pk=disponibilidade_id,
        ativo=True,
    )
    horario.ativo = False
    horario.save(update_fields=["ativo"])
    messages.success(request, "Horario desativado; o registro foi mantido no historico.")
    return redirect(f"{reverse('profissional')}?aba=agenda")
