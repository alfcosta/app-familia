**Especificação Funcional — Aplicativo de Tarefas Domésticas**
Definições de Perfis, Pontuação, Validação Remota e Notificações
Definição de Produto | Dezembro de 2026
**1. Visão Geral e Objetivo**
Este documento consolida as definições funcionais iniciais de um aplicativo mobile voltado para o gerenciamento de tarefas domésticas diárias de duas filhas pelos pais. O sistema tem como propósito estimular a responsabilidade, a autonomia e o engajamento das crianças por meio de mecânicas visuais de recompensa por pontos, validação remota por imagem, acompanhamento educativo e comunicação estruturada.
**Nota:** A lista definitiva de tarefas de cada nível de complexidade será cadastrada em uma etapa posterior, mantendo a estrutura de pontuação flexível para futuras definições.
**2. Perfis de Usuário e Autenticação**
O aplicativo opera com controle de acesso baseado em dois perfis distintos, garantindo que cada integrante da família visualize apenas as funcionalidades e informações adequadas ao seu papel.
**2.1 Autenticação Segura**
O acesso ao sistema ocorre por meio de uma tela de login segura. A autenticação identifica quem está utilizando o aplicativo no momento e direciona automaticamente a sessão para a interface correspondente ao perfil cadastrado (pais como administradores ou cada filha em seu respectivo painel individual).
**2.2 Matriz de Papéis e Permissões**
| **Perfil** | **Público-Alvo** | **Principais Responsabilidades** | **Interface Principal** |
| --- | --- | --- | --- |
| Administrador | Pais | Gerenciar tarefas, revisar fotos, aprovar ou rejeitar entregas, registrar observações e acompanhar relatórios | Painel de gestão, fila de validação e histórico |
| Usuário | Duas filhas (contas individuais) | Consultar tarefas pendentes, marcar conclusão, enviar foto comprobatória e acompanhar pontos | Painel visual gamificado com barra de progresso |

**3. Sistema de Pontuação por Complexidade**
Para incentivar o esforço proporcional em cada atividade, as tarefas são classificadas em três níveis de complexidade, cada um associado a uma pontuação fixa. Os pontos só são efetivamente creditados no saldo da filha após a validação positiva dos pais.
| **Nível de Complexidade** | **Pontuação** | **Critério de Esforço** | **Exemplos Ilustrativos** |
| --- | --- | --- | --- |
| Tarefas Simples (Rápidas) | 10 pontos | Atividades curtas e de execução cotidiana | Arrumar a cama, guardar brinquedos |
| Tarefas Moderadas | 25 pontos | Atividades que exigem organização ou atenção intermediária | Organizar material escolar, ajudar a pôr a mesa ou no jantar |
| Tarefas Complexas | 50 pontos | Atividades mais longas ou de maior responsabilidade | Limpar o quarto, passear com o pet |

**4. Experiência Visual e Engajamento (UI/UX)**
A interface do aplicativo é adaptada ao perfil conectado para equilibrar praticidade administrativa e motivação infantil, evitando sobrecarga visual.
**4.1 Painel dos Administradores (Pais)**
O painel dos pais prioriza a clareza operacional e o acompanhamento de longo prazo. A tela inicial destaca as tarefas pendentes de revisão com foto, o status diário de cada filha e o acesso rápido aos relatórios de desempenho e histórico de pontuações.
**4.2 Painel das Usuárias (Filhas)**
O painel de cada filha apresenta um design limpo, visual e focado nas tarefas pendentes do dia e no progresso acumulado. Para manter o engajamento diário sem poluir a tela, o sistema incorpora três elementos principais:
**Barra de progresso colorida:** Exibe o avanço de pontos em tempo real de forma individual para cada filha, gerando senso de conquista imediato.
**Avatares personalizáveis:** Permitem que cada criança personalize sua identidade visual dentro do aplicativo.
**Medalhas virtuais:** Conquistas desbloqueáveis que transformam a rotina doméstica em uma experiência lúdica.
**5. Fluxo de Execução, Validação Remota e Feedback**
O ciclo de vida de uma tarefa garante responsabilidade na entrega e transparência na avaliação parental, permitindo que os pais validem as atividades mesmo à distância.
- **Execução e Registro:** A filha realiza a tarefa atribuída e informa no aplicativo que a atividade foi concluída.
- **Envio de Evidência por Foto:** No momento da conclusão, a filha anexa uma fotografia comprovando o resultado da tarefa realizada.
- **Revisão Remota pelos Pais:** A tarefa entra em fila de revisão para os administradores, que visualizam a foto enviada e decidem entre aprovar integralmente, aprovar parcialmente ou não validar a conclusão.
- **Registro de Observações Parentais:** Os pais dispõem de um campo de observação específico para registrar justificativas, orientações ou elogios — recurso essencial especialmente quando a tarefa não for concluída ou for concluída apenas parcialmente.
- **Atualização de Saldo e Transparência:** Após a decisão, o saldo de pontos da filha é atualizado conforme a validação e o texto da observação fica registrado no histórico da tarefa, deixando claro o motivo de eventuais ajustes na pontuação.
**6. Sistema Duplo de Notificações**
Para equilibrar agilidade na revisão e visão consolidada da rotina, os administradores contam com dois formatos complementares de notificação:
**Alertas instantâneos:** Disparados em tempo real sempre que uma das filhas envia uma tarefa com foto para validação, permitindo revisão rápida pelos pais.
**Resumo diário:** Notificação consolidada enviada periodicamente ao fim do dia com o panorama das tarefas concluídas, pendentes e pontuações acumuladas, apoiando o acompanhamento de longo prazo.
**7. Próximos Passos**
Com as definições funcionais consolidadas neste documento, a próxima etapa consistirá na especificação técnica do aplicativo, abrangendo arquitetura, escolha de tecnologias mobile, armazenamento seguro das fotos de validação, serviço de envio de notificações e modelagem de dados — além do cadastramento posterior da lista definitiva de tarefas por nível de complexidade.
