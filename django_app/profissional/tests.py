from django.test import TestCase

from .models import Disponibilidade


class TelaProfissionalTests(TestCase):
    def dados_validos(self):
        return {
            "profissional": "Filipe Jose",
            "clinica": "Clinica Central",
            "data": "2030-05-10",
            "hora_inicio": "09:00",
            "hora_fim": "10:00",
            "duracao_minutos": "30",
        }

    def test_tela_mostra_formulario_sem_exigir_firebase(self):
        resposta = self.client.get("/profissional/")

        self.assertEqual(resposta.status_code, 200)
        self.assertContains(resposta, "Area do profissional")
        self.assertContains(resposta, 'name="profissional"')
        self.assertContains(resposta, 'type="date"')
        self.assertContains(resposta, 'type="time"')
        self.assertContains(resposta, 'lang="pt-BR"')
        self.assertContains(resposta, 'data-formato-seletor="data"')
        self.assertContains(resposta, 'data-formato-seletor="hora"')
        self.assertNotContains(resposta, "Entrar")

    def test_cadastro_salva_e_lista_registro_no_sqlite(self):
        resposta = self.client.post("/profissional/", self.dados_validos())

        self.assertRedirects(
            resposta,
            "/profissional/?aba=agenda",
            fetch_redirect_response=False,
        )
        self.assertEqual(Disponibilidade.objects.count(), 1)
        pagina = self.client.get("/profissional/")
        self.assertContains(pagina, "Horario cadastrado no banco de dados.")
        self.assertContains(pagina, "Clinica Central")
        self.assertContains(pagina, "10/05/2030")

    def test_intervalo_menor_que_duracao_nao_e_salvo(self):
        dados = self.dados_validos()
        dados["hora_fim"] = "09:15"

        resposta = self.client.post("/profissional/", dados)

        self.assertEqual(resposta.status_code, 200)
        self.assertContains(resposta, "O horario nao foi salvo. Confira:")
        self.assertContains(resposta, "O intervalo deve comportar pelo menos uma consulta.")
        self.assertEqual(Disponibilidade.objects.count(), 0)

    def test_data_passada_nao_bloqueia_o_cadastro(self):
        dados = self.dados_validos()
        dados["data"] = "2020-05-10"

        resposta = self.client.post("/profissional/", dados)

        self.assertRedirects(
            resposta,
            "/profissional/?aba=agenda",
            fetch_redirect_response=False,
        )
        self.assertEqual(Disponibilidade.objects.count(), 1)

    def test_desativar_preserva_registro_no_banco(self):
        horario = Disponibilidade.objects.create(
            profissional="Filipe Jose",
            clinica="Clinica Central",
            data="2030-05-10",
            hora_inicio="09:00",
            hora_fim="10:00",
            duracao_minutos=30,
        )

        resposta = self.client.post(f"/horarios/{horario.id}/desativar/")

        self.assertRedirects(
            resposta,
            "/profissional/?aba=agenda",
            fetch_redirect_response=False,
        )
        horario.refresh_from_db()
        self.assertFalse(horario.ativo)
        self.assertEqual(Disponibilidade.objects.count(), 1)
        pagina = self.client.get("/profissional/")
        self.assertContains(pagina, "Desativado")

    def test_desativar_registro_inexistente_retorna_404(self):
        resposta = self.client.post("/horarios/999/desativar/")

        self.assertEqual(resposta.status_code, 404)
