from datetime import datetime

from django import forms

from .models import Disponibilidade


class DisponibilidadeForm(forms.ModelForm):
    data = forms.DateField(
        label="Data",
        input_formats=["%Y-%m-%d"],
        widget=forms.DateInput(
            format="%Y-%m-%d",
            attrs={
                "type": "date",
                "lang": "pt-BR",
            },
        ),
    )
    hora_inicio = forms.TimeField(
        label="Hora de início",
        input_formats=["%H:%M"],
        widget=forms.TimeInput(
            format="%H:%M",
            attrs={
                "type": "time",
                "lang": "pt-BR",
            },
        ),
    )
    hora_fim = forms.TimeField(
        label="Hora de fim",
        input_formats=["%H:%M"],
        widget=forms.TimeInput(
            format="%H:%M",
            attrs={
                "type": "time",
                "lang": "pt-BR",
            },
        ),
    )

    class Meta:
        model = Disponibilidade
        fields = (
            "profissional",
            "clinica",
            "data",
            "hora_inicio",
            "hora_fim",
            "duracao_minutos",
        )
        labels = {
            "profissional": "Profissional",
            "clinica": "Clinica",
            "data": "Data",
            "hora_inicio": "Hora de início",
            "hora_fim": "Hora de fim",
            "duracao_minutos": "Duração (min)",
        }
        widgets = {
            "profissional": forms.TextInput(attrs={"placeholder": "Seu nome"}),
            "clinica": forms.TextInput(attrs={"placeholder": "Nome da clinica"}),
            "duracao_minutos": forms.NumberInput(
                attrs={"min": 10, "step": 5},
            ),
        }

    def clean(self):
        dados = super().clean()
        inicio = dados.get("hora_inicio")
        fim = dados.get("hora_fim")
        duracao = dados.get("duracao_minutos")

        if duracao is not None and (
            duracao < 10 or (duracao - 10) % 5
        ):
            self.add_error(
                "duracao_minutos",
                "Use pelo menos 10 minutos, em intervalos de 5.",
            )
        if inicio and fim and duracao is not None:
            data_base = datetime.min.date()
            inicio_dt = datetime.combine(data_base, inicio)
            fim_dt = datetime.combine(data_base, fim)
            if fim_dt <= inicio_dt:
                self.add_error("hora_fim", "A hora final deve ser depois da hora inicial.")
            elif (fim_dt - inicio_dt).total_seconds() < duracao * 60:
                self.add_error(
                    "hora_fim",
                    "O intervalo deve comportar pelo menos uma consulta.",
                )
        return dados
