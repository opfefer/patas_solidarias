
import React, { useState, useCallback } from 'react';

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Image,
    useWindowDimensions,
    Modal,
    TextInput,
    Alert
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';

import { enderecoServidor } from '../utils';

const cores = {
    fundo: '#F3E6D5',
    cabecalho: '#E8D4B4',
    marrom: '#5B3A29',
    texto: '#62463F',
    branco: '#FFF9F0',
    marromClaro: '#A87345',
    borda: '#DCC9B2',
    destaque: '#F0DFC5',
    verde: '#63845C',
    vermelho: '#B85C50'
};

export default function MinhasAdocoes() {
    const { width } = useWindowDimensions();
    const celular = width < 600;

    const [adocoes, setAdocoes] = useState([]);
    const [feedbacks, setFeedbacks] = useState([]);

    const [filtro, setFiltro] = useState('Todas');
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [imagensComErro, setImagensComErro] = useState({});

    // ESTADOS DO FEEDBACK
    const [modalFeedback, setModalFeedback] = useState(false);
    const [adocaoSelecionada, setAdocaoSelecionada] = useState(null);
    const [avaliacao, setAvaliacao] = useState(0);
    const [comentario, setComentario] = useState('');
    const [enviandoFeedback, setEnviandoFeedback] = useState(false);

    // ==========================================
    // NORMALIZAR E IDENTIFICAR STATUS
    // ==========================================

    const normalizarStatus = (status) => {
        return String(status || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim()
            .toLowerCase();
    };

    // Transforma variações do status em um padrão único
    const obterTipoStatus = (status) => {
        const valor = normalizarStatus(status);

        if (
            ['aprovada', 'aprovado', 'approved'].includes(valor)
        ) {
            return 'aprovada';
        }

        if (
            ['recusada', 'recusado', 'reprovada', 'reprovado', 'rejeitada', 'rejeitado', 'rejected'].includes(valor)
        ) {
            return 'recusada';
        }

        if (valor === 'pendente' || valor === 'pending') {
            return 'pendente';
        }

        return valor;
    };

    // ==========================================
    // CARREGAR ADOÇÕES E FEEDBACKS
    // ==========================================

    useFocusEffect(
        useCallback(() => {
            let ativo = true;

            async function carregarDados() {
                try {
                    setCarregando(true);
                    setErro('');

                    const usuarioSalvo = await AsyncStorage.getItem('UsuarioLogado');

                    if (!usuarioSalvo) {
                        throw new Error('Faça login novamente para visualizar suas adoções.');
                    }

                    const dadosLogin = JSON.parse(usuarioSalvo);

                    const token =
                        dadosLogin.token ||
                        dadosLogin.usuario?.token;

                    if (!token) {
                        throw new Error('Não foi possível identificar sua sessão. Faça login novamente.');
                    }

                    const resposta = await fetch(
                        `${enderecoServidor}/minhas-adocoes`,
                        {
                            method: 'GET',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                            }
                        }
                    );

                    const dados = await resposta.json();

                    if (!resposta.ok) {
                        throw new Error(
                            dados.error || 'Não foi possível carregar suas adoções.'
                        );
                    }

                    // DIAGNÓSTICO DOS STATUS
                    console.log('================================');
                    console.log('STATUS DAS ADOÇÕES:');

                    if (Array.isArray(dados)) {
                        dados.forEach(item => {
                            console.log({
                                id: item.id_adocao,
                                status: item.status_adocao,
                                statusNormalizado: normalizarStatus(item.status_adocao),
                                tipoIdentificado: obterTipoStatus(item.status_adocao)
                            });
                        });
                    } else {
                        console.log('A API não retornou uma lista:', dados);
                    }

                    console.log('================================');

                    if (ativo) {
                        setAdocoes(Array.isArray(dados) ? dados : []);
                        setImagensComErro({});
                    }

                    // CARREGAR FEEDBACKS JÁ ENVIADOS
                    try {
                        const respostaFeedback = await fetch(
                            `${enderecoServidor}/feedback-adocoes/minhas`,
                            {
                                method: 'GET',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`
                                }
                            }
                        );

                        const dadosFeedback = await respostaFeedback.json();

                        if (respostaFeedback.ok && ativo) {
                            setFeedbacks(
                                Array.isArray(dadosFeedback) ? dadosFeedback : []
                            );
                        } else if (!respostaFeedback.ok) {
                            console.log('Erro na consulta de feedbacks:', dadosFeedback);
                        }

                    } catch (erroFeedback) {
                        console.log('Erro ao carregar feedbacks:', erroFeedback);
                    }

                } catch (error) {
                    console.log('Erro ao carregar minhas adoções:', error);

                    if (ativo) {
                        setErro(error.message || 'Ocorreu um erro ao carregar suas adoções.');
                    }

                } finally {
                    if (ativo) {
                        setCarregando(false);
                    }
                }
            }

            carregarDados();

            return () => {
                ativo = false;
            };
        }, [])
    );

    // ==========================================
    // VERIFICAR SE JÁ ENVIOU FEEDBACK
    // ==========================================

    const obterFeedback = (idAdocao) => {
        return feedbacks.find(
            item => Number(item.id_adocao) === Number(idAdocao)
        );
    };

    // ==========================================
    // ABRIR MODAL DE AVALIAÇÃO
    // ==========================================

    const abrirModalFeedback = (adocao) => {
        setAdocaoSelecionada(adocao);
        setAvaliacao(0);
        setComentario('');
        setModalFeedback(true);
    };

    const fecharModalFeedback = () => {
        if (enviandoFeedback) return;

        setModalFeedback(false);
        setAdocaoSelecionada(null);
        setAvaliacao(0);
        setComentario('');
    };

    // ==========================================
    // ENVIAR FEEDBACK
    // ==========================================

    const enviarFeedback = async () => {
        if (!adocaoSelecionada) return;

        if (avaliacao < 1 || avaliacao > 5) {
            Alert.alert(
                'Avaliação necessária',
                'Selecione uma quantidade de estrelas antes de continuar.'
            );
            return;
        }

        if (!comentario.trim()) {
            Alert.alert(
                'Comentário necessário',
                'Escreva um comentário sobre sua experiência.'
            );
            return;
        }

        try {
            setEnviandoFeedback(true);

            const usuarioSalvo = await AsyncStorage.getItem('UsuarioLogado');

            if (!usuarioSalvo) {
                throw new Error('Sua sessão expirou. Faça login novamente.');
            }

            const dadosLogin = JSON.parse(usuarioSalvo);

            const token =
                dadosLogin.token ||
                dadosLogin.usuario?.token;

            if (!token) {
                throw new Error('Token não encontrado. Faça login novamente.');
            }

            const resposta = await fetch(
                `${enderecoServidor}/feedback-adocoes`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        id_adocao: adocaoSelecionada.id_adocao,
                        avaliacao,
                        comentario: comentario.trim()
                    })
                }
            );

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.error || dados.message || 'Não foi possível enviar seu feedback.'
                );
            }

            // ATUALIZAR LISTA LOCAL
            setFeedbacks(anterior => [
                ...anterior,
                {
                    id_adocao: adocaoSelecionada.id_adocao,
                    avaliacao,
                    comentario: comentario.trim(),
                    data_feedback: new Date().toISOString()
                }
            ]);

            setModalFeedback(false);
            setAdocaoSelecionada(null);
            setAvaliacao(0);
            setComentario('');

            Alert.alert(
                'Feedback enviado!',
                'Muito obrigado por compartilhar sua experiência com a gente! ❤️'
            );

        } catch (error) {
            console.log('Erro ao enviar feedback:', error);

            Alert.alert(
                'Não foi possível enviar',
                error.message || 'Tente novamente.'
            );

        } finally {
            setEnviandoFeedback(false);
        }
    };

    // ==========================================
    // FILTRAR ADOÇÕES
    // ==========================================

    const adocoesFiltradas = adocoes.filter((item) => {
        if (filtro === 'Todas') return true;

        return obterTipoStatus(item.status_adocao) ===
            obterTipoStatus(filtro);
    });

    // ==========================================
    // CONTADORES
    // ==========================================

    const totalPendentes = adocoes.filter(
        item => obterTipoStatus(item.status_adocao) === 'pendente'
    ).length;

    const totalAprovadas = adocoes.filter(
        item => obterTipoStatus(item.status_adocao) === 'aprovada'
    ).length;

    const totalRecusadas = adocoes.filter(
        item => obterTipoStatus(item.status_adocao) === 'recusada'
    ).length;

    // ==========================================
    // FORMATAÇÃO DA DATA
    // ==========================================

    const formatarData = (data) => {
        if (!data) return 'Data não informada';

        const valor = String(data);

        if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
            const [ano, mes, dia] = valor.split('-');
            return `${dia}/${mes}/${ano}`;
        }

        const dataFormatada = new Date(data);

        if (isNaN(dataFormatada.getTime())) {
            return 'Data não informada';
        }

        return dataFormatada.toLocaleDateString('pt-BR');
    };

    // ==========================================
    // INFORMAÇÕES DO STATUS
    // ==========================================

    const obterStatus = (status) => {
        const statusNormalizado = obterTipoStatus(status);

        if (statusNormalizado === 'aprovada') {
            return {
                texto: 'Aprovada',
                cor: cores.verde,
                icone: 'check-circle',
                descricao: 'Sua solicitação foi aprovada! Obrigado por oferecer um lar a esse animal.'
            };
        }

        if (statusNormalizado === 'recusada') {
            return {
                texto: 'Recusada',
                cor: cores.vermelho,
                icone: 'cancel',
                descricao: 'Sua solicitação não foi aprovada desta vez.'
            };
        }

        return {
            texto: 'Pendente',
            cor: cores.marromClaro,
            icone: 'schedule',
            descricao: 'Sua solicitação está aguardando a análise da equipe.'
        };
    };

    // ==========================================
    // CARD DE ADOÇÃO
    // ==========================================

    const renderizarAdocao = (item) => {
        const status = obterStatus(item.status_adocao);

        const temImagem =
            item.imagem &&
            !imagensComErro[item.id_adocao];

        // RECONHECE VARIAÇÕES DOS STATUS FINAIS
        const statusNormalizado = obterTipoStatus(item.status_adocao);

        const statusFinal = [
            'aprovada',
            'recusada'
        ].includes(statusNormalizado);

        const feedbackEnviado = obterFeedback(item.id_adocao);

        return (
            <View
                key={item.id_adocao}
                style={estilos.card}
            >
                <View style={[
                    estilos.conteudoCard,
                    celular && estilos.conteudoCardCelular
                ]}>

                    {/* IMAGEM DO ANIMAL */}

                    <View style={estilos.areaImagem}>
                        {temImagem ? (
                            <Image
                                source={{ uri: item.imagem }}
                                style={estilos.imagemAnimal}
                                resizeMode="cover"
                                onError={() => {
                                    setImagensComErro(anterior => ({
                                        ...anterior,
                                        [item.id_adocao]: true
                                    }));
                                }}
                            />
                        ) : (
                            <View style={estilos.imagemAlternativa}>
                                <MaterialIcons
                                    name="pets"
                                    size={45}
                                    color={cores.marromClaro}
                                />
                            </View>
                        )}
                    </View>

                    {/* INFORMAÇÕES */}

                    <View style={estilos.informacoes}>

                        <Text style={estilos.nomeAnimal}>
                            {item.nome_animal || 'Animal sem nome'}
                        </Text>

                        <Text style={estilos.detalhesAnimal}>
                            {item.especie || 'Espécie não informada'}
                            {item.raca ? ` • ${item.raca}` : ''}
                        </Text>

                        <View style={estilos.linhaDetalhes}>
                            <MaterialIcons
                                name="pets"
                                size={16}
                                color={cores.marromClaro}
                            />

                            <Text style={estilos.textoDetalhe}>
                                {item.porte || 'Porte não informado'}
                            </Text>
                        </View>

                        <View style={estilos.linhaDetalhes}>
                            <MaterialIcons
                                name="cake"
                                size={16}
                                color={cores.marromClaro}
                            />

                            <Text style={estilos.textoDetalhe}>
                                {item.idade || 'Idade não informada'}
                            </Text>
                        </View>

                        <View style={estilos.linhaDetalhes}>
                            <MaterialIcons
                                name="calendar-today"
                                size={16}
                                color={cores.marromClaro}
                            />

                            <Text style={estilos.textoDetalhe}>
                                Solicitação: {formatarData(item.data_adocao)}
                            </Text>
                        </View>

                    </View>
                </View>

                {/* STATUS */}

                <View style={estilos.areaStatus}>

                    <View style={[
                        estilos.etiquetaStatus,
                        { backgroundColor: status.cor }
                    ]}>
                        <MaterialIcons
                            name={status.icone}
                            size={17}
                            color={cores.branco}
                        />

                        <Text style={estilos.textoStatus}>
                            {status.texto}
                        </Text>
                    </View>

                    <Text style={estilos.descricaoStatus}>
                        {status.descricao}
                    </Text>

                    {/* AVALIAÇÃO */}

                    {statusFinal && (
                        <View style={estilos.areaFeedback}>

                            {feedbackEnviado ? (
                                <View style={estilos.feedbackEnviado}>
                                    <View style={estilos.linhaFeedback}>
                                        <MaterialIcons
                                            name="check-circle"
                                            size={19}
                                            color={cores.verde}
                                        />

                                        <Text style={estilos.textoFeedbackEnviado}>
                                            Feedback enviado
                                        </Text>
                                    </View>

                                    <View style={estilos.estrelasPequenas}>
                                        {[1, 2, 3, 4, 5].map(numero => (
                                            <MaterialIcons
                                                key={numero}
                                                name={
                                                    numero <= Number(feedbackEnviado.avaliacao)
                                                        ? 'star'
                                                        : 'star-border'
                                                }
                                                size={20}
                                                color="#D99A32"
                                            />
                                        ))}
                                    </View>

                                    {feedbackEnviado.comentario ? (
                                        <Text style={estilos.comentarioEnviado}>
                                            "{feedbackEnviado.comentario}"
                                        </Text>
                                    ) : null}
                                </View>
                            ) : (
                                <TouchableOpacity
                                    style={estilos.botaoAvaliar}
                                    onPress={() => abrirModalFeedback(item)}
                                >
                                    <MaterialIcons
                                        name="star"
                                        size={20}
                                        color={cores.branco}
                                    />

                                    <Text style={estilos.textoBotaoAvaliar}>
                                        Avaliar experiência
                                    </Text>
                                </TouchableOpacity>
                            )}

                        </View>
                    )}

                </View>
            </View>
        );
    };

    // ==========================================
    // TELA PRINCIPAL
    // ==========================================

    return (
        <>
            <ScrollView
                style={estilos.container}
                contentContainerStyle={estilos.conteudo}
                showsVerticalScrollIndicator={false}
            >

                {/* CABEÇALHO */}

                <View style={estilos.cabecalho}>
                    <View style={estilos.iconeCabecalho}>
                        <MaterialIcons
                            name="favorite"
                            size={30}
                            color={cores.marrom}
                        />
                    </View>

                    <View style={estilos.textosCabecalho}>
                        <Text style={estilos.titulo}>
                            Minhas Adoções
                        </Text>

                        <Text style={estilos.subtitulo}>
                            Acompanhe suas solicitações e fique por dentro das novidades!
                        </Text>
                    </View>
                </View>

                {/* RESUMO */}

                <View style={estilos.resumo}>
                    <View style={estilos.itemResumo}>
                        <Text style={estilos.numeroResumo}>
                            {adocoes.length}
                        </Text>

                        <Text style={estilos.textoResumo}>
                            Total
                        </Text>
                    </View>

                    <View style={estilos.divisorResumo} />

                    <View style={estilos.itemResumo}>
                        <Text style={[estilos.numeroResumo, { color: cores.marromClaro }]}>
                            {totalPendentes}
                        </Text>

                        <Text style={estilos.textoResumo}>
                            Pendentes
                        </Text>
                    </View>

                    <View style={estilos.divisorResumo} />

                    <View style={estilos.itemResumo}>
                        <Text style={[estilos.numeroResumo, { color: cores.verde }]}>
                            {totalAprovadas}
                        </Text>

                        <Text style={estilos.textoResumo}>
                            Aprovadas
                        </Text>
                    </View>

                    <View style={estilos.divisorResumo} />

                    <View style={estilos.itemResumo}>
                        <Text style={[estilos.numeroResumo, { color: cores.vermelho }]}>
                            {totalRecusadas}
                        </Text>

                        <Text style={estilos.textoResumo}>
                            Recusadas
                        </Text>
                    </View>
                </View>

                {/* FILTROS */}

                <Text style={estilos.tituloSecao}>
                    Minhas solicitações
                </Text>

                <View style={estilos.filtros}>
                    {['Todas', 'Pendente', 'Aprovada', 'Recusada'].map((opcao) => (
                        <TouchableOpacity
                            key={opcao}
                            style={[
                                estilos.botaoFiltro,
                                filtro === opcao && estilos.botaoFiltroAtivo
                            ]}
                            onPress={() => setFiltro(opcao)}
                        >
                            <Text style={[
                                estilos.textoFiltro,
                                filtro === opcao && estilos.textoFiltroAtivo
                            ]}>
                                {opcao === 'Todas' ? 'Todas' : `${opcao}s`}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* CARREGAMENTO */}

                {carregando ? (
                    <View style={estilos.estadoContainer}>
                        <ActivityIndicator
                            size="large"
                            color={cores.marrom}
                        />

                        <Text style={estilos.textoEstado}>
                            Carregando suas adoções...
                        </Text>
                    </View>
                ) : erro ? (

                    <View style={estilos.estadoContainer}>
                        <MaterialIcons
                            name="error-outline"
                            size={45}
                            color={cores.vermelho}
                        />

                        <Text style={estilos.textoErro}>
                            {erro}
                        </Text>
                    </View>

                ) : adocoesFiltradas.length === 0 ? (

                    <View style={estilos.estadoContainer}>
                        <MaterialIcons
                            name="pets"
                            size={55}
                            color={cores.marromClaro}
                        />

                        <Text style={estilos.tituloVazio}>
                            {adocoes.length === 0
                                ? 'Você ainda não possui solicitações.'
                                : 'Nenhuma solicitação encontrada.'}
                        </Text>

                        <Text style={estilos.textoEstado}>
                            {adocoes.length === 0
                                ? 'Quando você solicitar a adoção de um animal, ela aparecerá aqui!'
                                : 'Experimente selecionar outro filtro.'}
                        </Text>
                    </View>

                ) : (

                    <View style={estilos.lista}>
                        {adocoesFiltradas.map(renderizarAdocao)}
                    </View>
                )}

                {/* RODAPÉ */}

                <View style={estilos.rodape}>
                    <MaterialIcons
                        name="favorite"
                        size={17}
                        color={cores.marromClaro}
                    />

                    <Text style={estilos.textoRodape}>
                        Cada adoção é uma nova chance de amor!
                    </Text>
                </View>

            </ScrollView>

            {/* MODAL DE AVALIAÇÃO */}

            <Modal
                visible={modalFeedback}
                transparent
                animationType="fade"
                onRequestClose={fecharModalFeedback}
            >
                <View style={estilos.fundoModal}>
                    <View style={[
                        estilos.modalFeedback,
                        celular && estilos.modalFeedbackCelular
                    ]}>

                        <TouchableOpacity
                            style={estilos.botaoFecharModal}
                            onPress={fecharModalFeedback}
                            disabled={enviandoFeedback}
                        >
                            <MaterialIcons
                                name="close"
                                size={25}
                                color={cores.marrom}
                            />
                        </TouchableOpacity>

                        <View style={estilos.iconeModal}>
                            <MaterialIcons
                                name="favorite"
                                size={30}
                                color={cores.marrom}
                            />
                        </View>

                        <Text style={estilos.tituloModal}>
                            Como foi sua experiência?
                        </Text>

                        <Text style={estilos.subtituloModal}>
                            {adocaoSelecionada?.nome_animal
                                ? `Conte para nós sobre sua experiência com ${adocaoSelecionada.nome_animal}.`
                                : 'Sua opinião é muito importante para nós!'}
                        </Text>

                        <Text style={estilos.rotuloAvaliacao}>
                            Sua avaliação
                        </Text>

                        <View style={estilos.selecaoEstrelas}>
                            {[1, 2, 3, 4, 5].map(numero => (
                                <TouchableOpacity
                                    key={numero}
                                    onPress={() => setAvaliacao(numero)}
                                    disabled={enviandoFeedback}
                                >
                                    <MaterialIcons
                                        name={
                                            numero <= avaliacao
                                                ? 'star'
                                                : 'star-border'
                                        }
                                        size={42}
                                        color="#D99A32"
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={estilos.textoNota}>
                            {avaliacao === 0
                                ? 'Selecione uma nota de 1 a 5 estrelas'
                                : `${avaliacao} de 5 estrelas`}
                        </Text>

                        <Text style={estilos.rotuloAvaliacao}>
                            Seu comentário
                        </Text>

                        <TextInput
                            style={estilos.campoComentario}
                            placeholder="Conte como foi sua experiência..."
                            placeholderTextColor="#A58E7D"
                            value={comentario}
                            onChangeText={setComentario}
                            multiline
                            textAlignVertical="top"
                            maxLength={1000}
                            editable={!enviandoFeedback}
                        />

                        <Text style={estilos.contadorCaracteres}>
                            {comentario.length}/1000 caracteres
                        </Text>

                        <TouchableOpacity
                            style={[
                                estilos.botaoEnviarFeedback,
                                enviandoFeedback && { opacity: 0.7 }
                            ]}
                            onPress={enviarFeedback}
                            disabled={enviandoFeedback}
                        >
                            {enviandoFeedback ? (
                                <ActivityIndicator color={cores.branco} />
                            ) : (
                                <>
                                    <MaterialIcons
                                        name="send"
                                        size={19}
                                        color={cores.branco}
                                    />

                                    <Text style={estilos.textoEnviarFeedback}>
                                        Enviar avaliação
                                    </Text>
                                </>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={estilos.botaoCancelar}
                            onPress={fecharModalFeedback}
                            disabled={enviandoFeedback}
                        >
                            <Text style={estilos.textoCancelar}>
                                Cancelar
                            </Text>
                        </TouchableOpacity>

                    </View>
                </View>
            </Modal>
        </>
    );
}

// ==========================================
// ESTILOS
// ==========================================

const estilos = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: cores.fundo
    },

    conteudo: {
        padding: 22,
        paddingBottom: 40,
        maxWidth: 1100,
        width: '100%',
        alignSelf: 'center'
    },

    cabecalho: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: cores.cabecalho,
        padding: 20,
        borderRadius: 18,
        marginBottom: 20
    },

    iconeCabecalho: {
        width: 55,
        height: 55,
        borderRadius: 30,
        backgroundColor: cores.branco,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15
    },

    textosCabecalho: {
        flex: 1
    },

    titulo: {
        fontSize: 25,
        fontWeight: 'bold',
        color: cores.marrom
    },

    subtitulo: {
        fontSize: 14,
        color: cores.texto,
        marginTop: 5,
        lineHeight: 20
    },

    resumo: {
        flexDirection: 'row',
        backgroundColor: cores.branco,
        borderRadius: 16,
        paddingVertical: 18,
        paddingHorizontal: 8,
        justifyContent: 'space-around',
        alignItems: 'center',
        marginBottom: 28
    },

    itemResumo: {
        flex: 1,
        alignItems: 'center'
    },

    numeroResumo: {
        fontSize: 25,
        fontWeight: 'bold',
        color: cores.marrom
    },

    textoResumo: {
        fontSize: 11,
        color: cores.texto,
        marginTop: 4,
        textAlign: 'center'
    },

    divisorResumo: {
        width: 1,
        height: 35,
        backgroundColor: cores.borda
    },

    tituloSecao: {
        fontSize: 20,
        fontWeight: 'bold',
        color: cores.marrom,
        marginBottom: 14
    },

    filtros: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 9,
        marginBottom: 20
    },

    botaoFiltro: {
        paddingVertical: 10,
        paddingHorizontal: 17,
        borderRadius: 22,
        backgroundColor: cores.branco,
        borderWidth: 1,
        borderColor: cores.borda
    },

    botaoFiltroAtivo: {
        backgroundColor: cores.marrom,
        borderColor: cores.marrom
    },

    textoFiltro: {
        color: cores.texto,
        fontWeight: '600',
        fontSize: 13
    },

    textoFiltroAtivo: {
        color: cores.branco
    },

    lista: {
        gap: 16
    },

    card: {
        backgroundColor: cores.branco,
        borderRadius: 17,
        padding: 16,
        borderWidth: 1,
        borderColor: cores.borda,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4
    },

    conteudoCard: {
        flexDirection: 'row',
        gap: 17
    },

    conteudoCardCelular: {
        flexDirection: 'column'
    },

    areaImagem: {
        width: 125,
        height: 125,
        borderRadius: 13,
        overflow: 'hidden',
        backgroundColor: cores.destaque
    },

    imagemAnimal: {
        width: '100%',
        height: '100%'
    },

    imagemAlternativa: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    informacoes: {
        flex: 1,
        justifyContent: 'center',
        gap: 6
    },

    nomeAnimal: {
        fontSize: 19,
        fontWeight: 'bold',
        color: cores.marrom
    },

    detalhesAnimal: {
        fontSize: 13,
        color: cores.texto,
        marginBottom: 4
    },

    linhaDetalhes: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7
    },

    textoDetalhe: {
        fontSize: 13,
        color: cores.texto
    },

    areaStatus: {
        borderTopWidth: 1,
        borderTopColor: cores.borda,
        marginTop: 15,
        paddingTop: 13,
        gap: 9
    },

    etiquetaStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 20
    },

    textoStatus: {
        color: cores.branco,
        fontWeight: 'bold',
        fontSize: 12
    },

    descricaoStatus: {
        color: cores.texto,
        fontSize: 13,
        lineHeight: 19
    },

    estadoContainer: {
        backgroundColor: cores.branco,
        borderRadius: 17,
        padding: 30,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 190,
        gap: 12
    },

    textoEstado: {
        color: cores.texto,
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 21
    },

    textoErro: {
        color: cores.vermelho,
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 21
    },

    tituloVazio: {
        color: cores.marrom,
        fontSize: 17,
        fontWeight: 'bold',
        textAlign: 'center'
    },

    rodape: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 7,
        marginTop: 28
    },

    textoRodape: {
        color: cores.marromClaro,
        fontSize: 13,
        fontWeight: '600'
    },

    // ESTILOS DO FEEDBACK

    areaFeedback: {
        marginTop: 8,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: cores.borda
    },

    botaoAvaliar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'flex-start',
        backgroundColor: cores.marrom,
        paddingHorizontal: 17,
        paddingVertical: 11,
        borderRadius: 10,
        gap: 8
    },

    textoBotaoAvaliar: {
        color: cores.branco,
        fontSize: 13,
        fontWeight: 'bold'
    },

    feedbackEnviado: {
        backgroundColor: '#EEF3E9',
        borderRadius: 11,
        padding: 12,
        gap: 6
    },

    linhaFeedback: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7
    },

    textoFeedbackEnviado: {
        color: cores.verde,
        fontWeight: 'bold',
        fontSize: 13
    },

    estrelasPequenas: {
        flexDirection: 'row',
        alignItems: 'center'
    },

    comentarioEnviado: {
        color: cores.texto,
        fontSize: 13,
        lineHeight: 19,
        fontStyle: 'italic',
        marginTop: 3
    },

    // MODAL

    fundoModal: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.55)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 18
    },

    modalFeedback: {
        width: '100%',
        maxWidth: 500,
        backgroundColor: cores.branco,
        borderRadius: 20,
        padding: 25,
        alignItems: 'center',
        maxHeight: '90%'
    },

    modalFeedbackCelular: {
        padding: 20
    },

    botaoFecharModal: {
        alignSelf: 'flex-end',
        padding: 3
    },

    iconeModal: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: cores.cabecalho,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12
    },

    tituloModal: {
        fontSize: 21,
        fontWeight: 'bold',
        color: cores.marrom,
        textAlign: 'center'
    },

    subtituloModal: {
        color: cores.texto,
        fontSize: 13,
        textAlign: 'center',
        lineHeight: 20,
        marginTop: 7,
        marginBottom: 20
    },

    rotuloAvaliacao: {
        color: cores.marrom,
        fontSize: 14,
        fontWeight: 'bold',
        alignSelf: 'flex-start',
        marginBottom: 9,
        marginTop: 8
    },

    selecaoEstrelas: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 5
    },

    textoNota: {
        color: cores.texto,
        fontSize: 12,
        marginTop: 5,
        marginBottom: 12
    },

    campoComentario: {
        width: '100%',
        minHeight: 110,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: cores.borda,
        borderRadius: 12,
        padding: 13,
        color: cores.texto,
        fontSize: 14
    },

    contadorCaracteres: {
        alignSelf: 'flex-end',
        color: cores.marromClaro,
        fontSize: 11,
        marginTop: 5
    },

    botaoEnviarFeedback: {
        width: '100%',
        backgroundColor: cores.marrom,
        borderRadius: 11,
        paddingVertical: 13,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        marginTop: 18
    },

    textoEnviarFeedback: {
        color: cores.branco,
        fontWeight: 'bold',
        fontSize: 14
    },

    botaoCancelar: {
        paddingVertical: 12,
        marginTop: 3
    },

    textoCancelar: {
        color: cores.texto,
        fontWeight: '600',
        fontSize: 13
    }
});