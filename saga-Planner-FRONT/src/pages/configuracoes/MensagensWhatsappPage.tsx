import React, { useCallback, useEffect, useState } from "react";
import {
    Box,
    Typography,
    Button,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Divider,
    Tooltip,
    CircularProgress,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Chip,
    Paper,
    Alert,
    Card,
    CardContent
} from "@mui/material";
import Grid from "@mui/material/Grid";
import {
    InfoOutlined as InfoIcon,
    Edit as EditIcon,
    ExpandMore as ExpandMoreIcon,
    Help as HelpIcon,
} from "@mui/icons-material";

import api from "../../services/api";
import StyledPaper from "../../components/StyledPaper";
import Navbar from "../../components/Navbar/Navbar";
import { idEmpresa } from "../../services/globals";
import { toast } from "react-toastify";

interface MessageConfig {
    key: string;
    titulo: string;
    descricao: string;
    conteudo: string;
}

import { defaultTemplates, contextData } from "./MensagensWhatsappStatic";

const WhatsappPage: React.FC = () => { 
    const [messages, setMessages] = useState<MessageConfig[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [isInfoModalOpen, setInfoModalOpen] = useState<boolean>(false);
    const [isEditModalOpen, setEditModalOpen] = useState<boolean>(false);
    const [currentEditingMessage, setCurrentEditingMessage] = useState<MessageConfig | null>(null);
    const [editText, setEditText] = useState<string>("");

    const fetchMessages = useCallback(async () => {
        setLoading(true);
        try {
            const response = await api.get(`/mensagens/${idEmpresa}`);
            setMessages(response.data);
        } catch (error) {
            toast.error("Erro ao carregar as mensagens.");
            console.error("Erro ao buscar mensagens:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMessages();
    }, [fetchMessages]);

    const handleEditClick = (message: MessageConfig) => {
        setCurrentEditingMessage(message);
        setEditText(message.conteudo);
        setEditModalOpen(true);
    };

    const handleCloseEditModal = () => {
        setEditModalOpen(false);
        setCurrentEditingMessage(null);
        setEditText("");
    };

    const handleSaveChanges = async () => {
        if (!currentEditingMessage) return;

        try {
            const url = `/mensagens/${idEmpresa}/${currentEditingMessage.key}`;
            await api.put(url, JSON.stringify(editText), {
                 headers: { 'Content-Type': 'application/json' }
            });
            toast.success("Mensagem salva com sucesso!");
            
            setMessages(prevMessages => 
                prevMessages.map(msg => 
                    msg.key === currentEditingMessage.key ? { ...msg, conteudo: editText } : msg
                )
            );
        } catch (error) {
            toast.error("Erro ao salvar a mensagem.");
            console.error("Erro ao salvar mensagem:", error);
        } finally {
            await fetchMessages();
            handleCloseEditModal();
        }
    };

    const insertVariable = (variable: string) => {
        const textarea = document.getElementById('message-input') as HTMLTextAreaElement;
        if (textarea) {
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const newText = editText.substring(0, start) + variable + editText.substring(end);
            setEditText(newText);
            
            // Restaurar posição do cursor
            setTimeout(() => {
                textarea.focus();
                textarea.setSelectionRange(start + variable.length, start + variable.length);
            }, 0);
        }
    };

    const useDefaultTemplate = (messageKey: string) => {
        const template = defaultTemplates[messageKey as keyof typeof defaultTemplates];
        if (template && currentEditingMessage) {
            setEditText(template);
            toast.success("Template padrão aplicado! Você pode personalizar a mensagem.");
        }
    };

    const renderContextHelp = (messageKey: string) => {
        const context = contextData[messageKey as keyof typeof contextData];
        if (!context) return null;

        return (
            <Box sx={{ width: '100%', p: 2, bgcolor: '#fafafa', borderRadius: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', color: 'primary.main' }}>
                        <HelpIcon sx={{ mr: 1 }} />
                        Variáveis Disponíveis
                    </Typography>
                    {defaultTemplates[messageKey as keyof typeof defaultTemplates] && (
                        <Button
                            size="small"
                            variant="outlined"
                            // eslint-disable-next-line react-hooks/rules-of-hooks
                            onClick={() => useDefaultTemplate(messageKey)}
                            sx={{ flexShrink: 0 }}
                        >
                            Aplicar Template Padrão
                        </Button>
                    )}
                </Box>
                
                <Alert severity="info" sx={{ mb: 2, fontSize: '0.875rem' }}>
                    Use as variáveis no formato <code>{`{{Objeto.Propriedade}}`}</code> para personalizar sua mensagem. Clique no botão "Inserir" para adicionar automaticamente.
                </Alert>

                <Typography variant="subtitle1" color="primary" sx={{ mb: 1, fontWeight: 600 }}>
                    {context.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {context.description}
                </Typography>

                {context.objects.map((obj) => (
                    <Accordion key={obj.name} sx={{ mb: 1, boxShadow: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ bgcolor: 'grey.100' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                {React.cloneElement(obj.icon, { sx: { mr: 1, color: 'primary.main' } })}
                                <Typography sx={{ fontWeight: 600, color: 'text.primary' }}>
                                    {obj.name}
                                </Typography>
                            </Box>
                        </AccordionSummary>
                        <AccordionDetails sx={{ bgcolor: 'white' }}>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontStyle: 'italic' }}>
                                {obj.description}
                            </Typography>
                            {obj.properties.map((prop) => (
                                <Paper key={prop.name} variant="outlined" sx={{ p: 2, mb: 1.5 }}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                        <Box sx={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            justifyContent: 'space-between',
                                            gap: 1,
                                            flexWrap: 'wrap'
                                        }}>
                                            <Typography 
                                                variant="body2" 
                                                sx={{ 
                                                    fontFamily: 'monospace', 
                                                    bgcolor: 'grey.100', 
                                                    px: 1, 
                                                    py: 0.5, 
                                                    borderRadius: 1,
                                                    flex: '1 1 auto',
                                                    minWidth: 0,
                                                    wordBreak: 'break-all'
                                                }}
                                            >
                                                {`{{${obj.name}.${prop.name}}}`}
                                            </Typography>
                                            <Button
                                                size="small"
                                                variant="contained"
                                                onClick={() => insertVariable(`{{${obj.name}.${prop.name}}}`)}
                                                sx={{ 
                                                    minWidth: 'auto', 
                                                    px: 2,
                                                    flexShrink: 0,
                                                    alignSelf: 'flex-start'
                                                }}
                                            >
                                                Inserir
                                            </Button>
                                        </Box>
                                        <Typography variant="body2" color="text.secondary">
                                            <strong>Descrição:</strong> {prop.description}
                                            {prop.example && (
                                                <><br /><strong>Exemplo:</strong> <em>{prop.example}</em></>
                                            )}
                                        </Typography>
                                    </Box>
                                </Paper>
                            ))}
                        </AccordionDetails>
                    </Accordion>
                ))}
            </Box>
        );
    };

    const renderMessageItem = (msg: MessageConfig) => (
        <Card key={msg.key} sx={{ mb: 3, boxShadow: 2 }}>
            <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                            {msg.titulo}
                        </Typography>
                        <Tooltip title={msg.descricao} placement="top">
                            <IconButton size="small" sx={{ ml: 1 }}>
                                <InfoIcon fontSize="small" color="action" />
                            </IconButton>
                        </Tooltip>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Button
                            variant="contained"
                            startIcon={<EditIcon />}
                            onClick={() => handleEditClick(msg)}
                            sx={{ px: 3 }}
                        >
                            Editar Mensagem
                        </Button>
                    </Box>
                </Box>
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {msg.descricao}
                </Typography>
                
                <Paper sx={{ 
                    p: 2, 
                    bgcolor: 'grey.50', 
                    border: '1px solid', 
                    borderColor: 'grey.200',
                    borderRadius: 2
                }}>
                    <Typography variant="body1" sx={{ 
                        fontFamily: 'Courier New, monospace', 
                        whiteSpace: 'pre-wrap',
                        lineHeight: 1.6
                    }}>
                        {msg.conteudo}
                    </Typography>
                </Paper>
               
            </CardContent>
        </Card>
    );

    const renderInfoContent = () => (
        <Box>
            <Typography variant="h5" sx={{ mb: 3, color: 'primary.main', fontWeight: 600 }}>
                Sistema de Mensagens WhatsApp - Guia Completo
            </Typography>
            
            <Alert severity="info" sx={{ mb: 3 }}>
                <Typography variant="body2">
                    Este sistema permite personalizar mensagens automáticas do WhatsApp que são enviadas em diferentes momentos do processo de agendamento e atendimento.
                </Typography>
            </Alert>

            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: 'text.primary' }}>
                🔄 Como Funciona o Sistema
            </Typography>
            <Box sx={{ mb: 3, pl: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>• <strong>Mensagens Automáticas:</strong> Cada mensagem é enviada automaticamente em momentos específicos</Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>• <strong>Variáveis Dinâmicas:</strong> Use o formato <code>{`{{Objeto.Propriedade}}`}</code> para inserir dados em tempo real</Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>• <strong>Contextos Específicos:</strong> Cada tipo de mensagem tem objetos e propriedades diferentes disponíveis</Typography>
                <Typography variant="body2">• <strong>Personalização Total:</strong> Você pode editar o texto livremente mantendo as variáveis</Typography>
            </Box>

            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: 'text.primary', textAlign: 'center' }}>
                📱 Tipos de Mensagem Disponíveis
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3, justifyContent: 'center' }}>
               <Grid
                  display="grid"
                  gap={2}
                  gridTemplateColumns={{
                     xs: '1fr',
                     sm: 'repeat(2, 1fr)',
                     md: 'repeat(3, 1fr)',
                  }}
                  sx={{ mb: 3 }}
                  >
                  {Object.entries(contextData).map(([key, context]) => (
                     <Box key={key}>
                        <Paper sx={{ p: 2, border: '1px solid', borderColor: 'grey.300', height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1, color: 'primary.main', textAlign: 'center' }}>
                           {context.name.replace('Contexto de ', '')}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mb: 2, flex: 1 }}>
                           {context.description}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', justifyContent: 'center' }}>
                           {context.objects.map(obj => (
                              <Chip
                              key={obj.name}
                              label={obj.name}
                              size="small"
                              variant="outlined"
                              component="span"
                              icon={React.cloneElement(obj.icon, { fontSize: 'small' })}
                              />
                           ))}
                        </Box>
                        </Paper>
                     </Box>
                  ))}
                  </Grid>
            </Grid>

            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: 'text.primary' }}>
                💡 Exemplo Prático
            </Typography>
            <Paper sx={{ p: 3, bgcolor: 'grey.50', mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 2, fontWeight: 600 }}>
                    Texto da mensagem:
                </Typography>
                <Paper sx={{ p: 2, bgcolor: 'white', border: '1px dashed grey' }}>
                    <Typography variant="body2" sx={{ fontFamily: 'Courier New, monospace' }}>
                     {
                        `Olá {{Motorista.NomeMotorista}}!
                        Seu agendamento {{Agendamento.CodigoAgendamento}} está confirmado para {{Agendamento.Data}} no site {{Site.NomeSite}}.
                        Endereço: {{Site.Endereco}}, {{Site.NumeroEndereco}}
                        Funcionamento: {{Site.HoraInicioOperacao}} às {{Site.HoraFimOperacao}}

                        Atenciosamente,
                        {{Empresa.NomeEmpresa}}`
                     }
                    </Typography>
                </Paper>
                <Typography variant="body2" sx={{ mt: 2, fontStyle: 'italic', color: 'text.secondary' }}>
                    ↑ Esta mensagem será personalizada automaticamente com os dados reais do agendamento
                </Typography>
            </Paper>

            <Alert severity="success" sx={{ mt: 2 }}>
                <Typography variant="body2">
                    <strong>Dica:</strong> Ao editar uma mensagem, use o painel lateral para visualizar todas as variáveis disponíveis e inseri-las automaticamente clicando nos botões "Inserir".
                </Typography>
            </Alert>
        </Box>
    );

    return (
        <Box sx={{
            display: 'flex',
            height: '100vh',
            p: 0,
            boxSizing: 'border-box', 
        }}>
            <Navbar />

            {/* Conteúdo Principal */}
            <StyledPaper sx={{ flex: 1, p: { xs: 2, sm: 4 }, overflowY: 'auto' }}>
               {(
                  <>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
                           <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
                              Mensagens do WhatsApp
                           </Typography>
                           <Tooltip title="Ver guia completo de utilização" placement="top">
                              <IconButton onClick={() => setInfoModalOpen(true)} sx={{ ml: 1.5 }}>
                                    <InfoIcon color="primary" />
                              </IconButton>
                           </Tooltip>
                        </Box>

                        <Alert severity="info" sx={{ mb: 3 }}>
                            <Typography variant="body2">
                                Configure as mensagens automáticas enviadas pelo WhatsApp em diferentes momentos do processo. 
                                Use variáveis dinâmicas para personalizar cada mensagem com dados específicos do contexto.
                            </Typography>
                        </Alert>

                        {loading ? (
                           <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
                              <CircularProgress size={48} />
                           </Box>
                        ) : (
                           <Box>
                               {messages.map(renderMessageItem)}
                           </Box>
                        )}
                  </>
               )}
            </StyledPaper>

            {/* Modal de Informações Detalhadas */}
            <Dialog 
                open={isInfoModalOpen} 
                onClose={() => setInfoModalOpen(false)} 
                maxWidth="lg" 
                fullWidth
                PaperProps={{ sx: { borderRadius: 2 } }}
            >
               <DialogTitle sx={{ pb: 1 }}>
                   <Typography variant="h5" component="div" sx={{ fontWeight: 600 }}>
                       Sistema de Mensagens WhatsApp
                   </Typography>
               </DialogTitle>
               <DialogContent sx={{ pt: 2 }}>
                  {renderInfoContent()}
               </DialogContent>
               <DialogActions sx={{ p: 3 }}>
                  <Button onClick={() => setInfoModalOpen(false)} variant="contained" size="large">
                        Entendi, vamos começar!
                  </Button>
               </DialogActions>
            </Dialog>

            {/* Modal de Edição com Painel de Ajuda */}
            <Dialog 
                open={isEditModalOpen} 
                onClose={handleCloseEditModal} 
                fullWidth 
                maxWidth={false}
                PaperProps={{ 
                    sx: { 
                        width: { xs: '95vw', md: '95vw' }, 
                        height: { xs: '95vh', md: '90vh' },
                        maxWidth: 'none',
                        borderRadius: 2
                    } 
                }}
            >
                <DialogTitle sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
                        Editar: {currentEditingMessage?.titulo}
                    </Typography>
                </DialogTitle>
                <DialogContent sx={{ 
                    p: 0, 
                    display: 'flex', 
                    height: { xs: 'calc(95vh - 120px)', md: 'calc(90vh - 120px)' },
                    flexDirection: { xs: 'column', md: 'row' }
                }}>
                    {/* Área de Edição */}
                    <Box sx={{ 
                        flex: '1 1 auto',
                        minWidth: 0,
                        p: 3, 
                        display: 'flex', 
                        flexDirection: 'column',
                        maxWidth: { xs: '100%', md: 'calc(100% - 420px)' },
                        minHeight: { xs: '50%', md: 'auto' }
                    }}>
                        <TextField
                            id="message-input"
                            autoFocus
                            label="Conteúdo da Mensagem"
                            fullWidth
                            multiline
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            variant="outlined"
                            sx={{ 
                                flex: 1,
                                '& .MuiInputBase-root': {
                                    height: '100%',
                                    alignItems: 'flex-start',
                                },
                                '& .MuiInputBase-input': { 
                                    fontFamily: 'Courier New, monospace',
                                    fontSize: '14px',
                                    lineHeight: 1.6,
                                    height: '100% !important',
                                    overflow: 'auto !important'
                                }
                            }}
                        />
                        <Alert severity="info" sx={{ mt: 2, flexShrink: 0 }}>
                            <Typography variant="body2">
                                💡 <strong>Como usar:</strong> Digite sua mensagem normalmente e use o painel lateral para inserir variáveis. 
                                As variáveis no formato <code>{`{{Objeto.Propriedade}}`}</code> serão substituídas pelos valores reais no envio.
                            </Typography>
                        </Alert>
                    </Box>
                    
                    {/* Divisor */}
                    <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', md: 'block' } }} />
                    <Divider orientation="horizontal" flexItem sx={{ display: { xs: 'block', md: 'none' } }} />
                    
                    {/* Painel de Ajuda */}
                    <Box sx={{ 
                        width: { xs: '100%', md: 420 }, 
                        minWidth: { xs: 'auto', md: 420 },
                        maxWidth: { xs: '100%', md: 420 },
                        height: { xs: '50%', md: '100%' }, 
                        overflowY: 'auto',
                        flexShrink: 0
                    }}>
                        {currentEditingMessage && renderContextHelp(currentEditingMessage.key)}
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3, borderTop: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
                    <Button onClick={handleCloseEditModal} size="large">
                        Cancelar
                    </Button>
                    <Button 
                        onClick={handleSaveChanges} 
                        variant="contained" 
                        size="large"
                        sx={{ px: 4 }}
                    >
                        Salvar Mensagem
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default WhatsappPage;