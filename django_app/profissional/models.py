from django.db import models


class Disponibilidade(models.Model):
    profissional = models.CharField(max_length=100)
    clinica = models.CharField(max_length=120)
    data = models.DateField()
    hora_inicio = models.TimeField()
    hora_fim = models.TimeField()
    duracao_minutos = models.PositiveSmallIntegerField(default=30)
    ativo = models.BooleanField(default=True)
    criado_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["data", "hora_inicio", "profissional"]
        verbose_name = "horario profissional"
        verbose_name_plural = "horarios profissionais"

    def __str__(self):
        return f"{self.profissional} - {self.data} {self.hora_inicio}"
