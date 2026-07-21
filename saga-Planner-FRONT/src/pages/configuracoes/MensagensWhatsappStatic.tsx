import PersonIcon from '@mui/icons-material/Person';
import TruckIcon from '@mui/icons-material/LocalShipping';
import BusinessIcon from '@mui/icons-material/Business';
import ScheduleIcon from '@mui/icons-material/Schedule';
import LocationIcon from '@mui/icons-material/LocationOn';

export const defaultTemplates = {
    agendamento: `*Sistema SAGA*

👋 Olá {{Motorista.NomeMotorista}}, sua carga foi agendada para *{{Agendamento.Data}}*.
📍{{Site.Endereco}}, {{Site.NumeroEndereco}}
📒 Código Agendamento: {{Agendamento.CodigoAgendamento}}
🧭 Apresente-se com 1h de antecedência.`,

    boas_vindas: `*Sistema SAGA*

👋 Olá {{Motorista.NomeMotorista}}, seja bem-vindo à planta *{{Site.NomeSite}}*.
✅ Seu check-in foi realizado com sucesso.
Vá para o local de espera: {{Local.NomeLocal}} - {{Local.CodigoLocal}}
Aguarde novas instruções.
Qualquer alteração, informaremos por aqui 🚛`,

    saida: `*Sistema SAGA*

👋 Olá {{Motorista.NomeMotorista}},
✅ Sua operação em *{{Site.NomeSite}}* foi finalizada.
Agradecemos pela sua visita e desejamos uma boa viagem! 🚛`,

    chamada_box: `*Sistema SAGA*

👋 Olá {{Motorista.NomeMotorista}},
🚛 Dirija-se ao Local *{{Local.NomeLocal}}*, {{Local.CodigoLocal}} para iniciar o processo de carga/descarga.
👷‍ Siga as orientações da equipe no local.`,

    cadastro: `*Sistema SAGA*

👋 Olá {{Motorista.NomeMotorista}},
✅ Seu cadastro foi realizado com sucesso pela empresa {{Empresa.NomeEmpresa}}.
🚛 Agora você faz parte do nosso sistema de agendamentos!
📲 Em breve, você poderá receber agendamentos de carga e descarga diretamente por aqui.

Fique atento às notificações e, em caso de dúvidas, entre em contato com sua transportadora.

🤝 Bem-vindo ao SAGA!`,
    movimentacao: `*Sistema SAGA*

👋 Olá {{Motorista.NomeMotorista}},
📒 Código Agendamento: *{{Agendamento.CodigoAgendamento}}*
Vá para o local Indicado: *{{LocalDestino.NomeLocal}}* - *{{LocalDestino.CodigoLocal}}*
E siga as instruções do local.`
};

export const contextData = {
    cadastro: {
        name: "Contexto de Cadastro",
        description: "Disponível após o cadastro de um novo motorista.",
        objects: [
            {
                name: "Motorista",
                icon: <PersonIcon />,
                description: "Informações do motorista cadastrado.",
                properties: [
                    { name: "NomeMotorista", description: "Nome completo do motorista", example: "João Silva" },
                    { name: "CPF", description: "CPF do motorista", example: "123.456.789-10" },
                    { name: "NumeroCelular1", description: "Número de celular principal", example: "(11) 99999-9999" },
                    { name: "Email", description: "E-mail do motorista", example: "joao@email.com" },
                    { name: "CarteiraHabilitacao", description: "Número da CNH", example: "12345678901" },
                ]
            },
            {
                name: "Transportadora",
                icon: <TruckIcon />,
                description: "Dados da transportadora do motorista.",
                properties: [
                    { name: "NomeTransportadora", description: "Nome da transportadora", example: "Trans Logística Ltda" },
                    { name: "CodigoProprietario", description: "Código identificador", example: "TRANS001" },
                ]
            },
            {
                name: "Empresa",
                icon: <BusinessIcon />,
                description: "Informações da empresa do sistema.",
                properties: [
                    { name: "NomeEmpresa", description: "Nome da empresa", example: "Saga Planner" },
                    { name: "CodigoEmpresa", description: "Código da empresa", example: "SAGA001" },
                ]
            }
        ]
    },
    agendamento: {
        name: "Contexto de Agendamento",
        description: "Disponível após a criação de um agendamento.",
        objects: [
            {
                name: "Agendamento",
                icon: <ScheduleIcon />,
                description: "Dados do agendamento criado.",
                properties: [
                    { name: "CodigoAgendamento", description: "Código único do agendamento", example: "AGD001" },
                    { name: "Data", description: "Data e hora do agendamento", example: "15/03/2024 14:30" },
                    { name: "Observacao", description: "Observações do agendamento", example: "Carga frágil" },
                ]
            },
            {
                name: "Site",
                icon: <LocationIcon />,
                description: "Local onde será realizado o agendamento.",
                properties: [
                    { name: "NomeSite", description: "Nome do site", example: "Centro de Distribuição SP" },
                    { name: "Endereco", description: "Endereço do site", example: "Rua das Flores, 123" },
                ]
            },
            { name: "Motorista", icon: <PersonIcon />, description: "Motorista responsável.", properties: [{ name: "NomeMotorista", description: "Nome do motorista", example: "Maria Santos" }] },
            { name: "Empresa", icon: <BusinessIcon />, description: "Empresa do sistema.", properties: [{ name: "NomeEmpresa", description: "Nome da empresa", example: "Saga Planner" }] }
        ]
    },
    boas_vindas: {
        name: "Contexto de Boas Vindas",
        description: "Disponível quando o motorista chega ao local.",
        objects: [
            { name: "Agendamento", icon: <ScheduleIcon />, description: "Agendamento atual.", properties: [{ name: "CodigoAgendamento", description: "Código do agendamento", example: "AGD001" }, { name: "DataChegada", description: "Horário de chegada", example: "15/03/2024 14:25" }] },
            { name: "Motorista", icon: <PersonIcon />, description: "Motorista que chegou.", properties: [{ name: "NomeMotorista", description: "Nome do motorista", example: "Carlos Lima" }] },
            { name: "Local", icon: <LocationIcon />, description: "Local de destino (espera).", properties: [{ name: "NomeLocal", description: "Nome do local", example: "Pátio de Espera 1" }] },
            { name: "Site", icon: <LocationIcon />, description: "Site onde está localizado.", properties: [{ name: "NomeSite", description: "Nome do site", example: "CD São Paulo" }] },
            { name: "Empresa", icon: <BusinessIcon />, description: "Empresa do sistema.", properties: [{ name: "NomeEmpresa", description: "Nome da empresa", example: "Saga Planner" }] }
        ]
    },
    chamada_box: {
        name: "Contexto de Chamada para Box",
        description: "Usado para chamar motorista para o atendimento.",
        objects: [
            { name: "Agendamento", icon: <ScheduleIcon />, description: "Agendamento em atendimento.", properties: [{ name: "CodigoAgendamento", description: "Código do agendamento", example: "AGD001" }] },
            { name: "Motorista", icon: <PersonIcon />, description: "Motorista a ser chamado.", properties: [{ name: "NomeMotorista", description: "Nome do motorista", example: "Ana Costa" }] },
            { name: "Local", icon: <LocationIcon />, description: "Local de atendimento (Box).", properties: [{ name: "NomeLocal", description: "Nome do box/local", example: "Box 3" }] },
            { name: "Empresa", icon: <BusinessIcon />, description: "Empresa do sistema.", properties: [{ name: "NomeEmpresa", description: "Nome da empresa", example: "Saga Planner" }] }
        ]
    },
    saida: {
        name: "Contexto de Saída",
        description: "Enviado quando motorista conclui a operação.",
        objects: [
            { name: "Agendamento", icon: <ScheduleIcon />, description: "Agendamento concluído.", properties: [{ name: "CodigoAgendamento", description: "Código do agendamento", example: "AGD001" }, { name: "DataSaida", description: "Data/hora da saída", example: "15/03/2024 16:45" }] },
            { name: "Motorista", icon: <PersonIcon />, description: "Motorista que está saindo.", properties: [{ name: "NomeMotorista", description: "Nome do motorista", example: "Pedro Alves" }] },
            { name: "Site", icon: <LocationIcon />, description: "Site de onde está saindo.", properties: [{ name: "NomeSite", description: "Nome do site", example: "CD Rio de Janeiro" }] },
            { name: "Empresa", icon: <BusinessIcon />, description: "Empresa do sistema.", properties: [{ name: "NomeEmpresa", description: "Nome da empresa", example: "Saga Planner" }] }
        ]
    },
    movimentacao: {
        name: "Contexto de Movimentação",
        description: "Enviado quando o motorista é instruído a se mover entre locais.",
        objects: [
            { name: "Agendamento", icon: <ScheduleIcon />, description: "Agendamento em andamento.", properties: [{ name: "CodigoAgendamento", description: "Código do agendamento", example: "AGD001" }] },
            { name: "Motorista", icon: <PersonIcon />, description: "Motorista sendo movimentado.", properties: [{ name: "NomeMotorista", description: "Nome do motorista", example: "Juliana Lima" }] },
            /*{
                name: "LocalOrigem",
                icon: <LocationIcon />,
                description: "Local onde o motorista se encontra atualmente.",
                properties: [
                    { name: "NomeLocal", description: "Nome do local de origem", example: "Pátio de Espera 1" },
                    { name: "CodigoLocal", description: "Código do local de origem", example: "PE-01" },
                ]
            },*/
            {
                name: "LocalDestino",
                icon: <LocationIcon />,
                description: "Local para onde o motorista deve se dirigir.",
                properties: [
                    { name: "NomeLocal", description: "Nome do local de destino", example: "Box 5" },
                    { name: "CodigoLocal", description: "Código do local de destino", example: "BX-05" },
                ]
            },
            { name: "Site", icon: <LocationIcon />, description: "Site onde a operação ocorre.", properties: [{ name: "NomeSite", description: "Nome do site", example: "CD São Paulo" }] },
            { name: "Empresa", icon: <BusinessIcon />, description: "Empresa do sistema.", properties: [{ name: "NomeEmpresa", description: "Nome da empresa", example: "Saga Planner" }] }
        ]
    }
};
