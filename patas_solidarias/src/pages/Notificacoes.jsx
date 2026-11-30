
import React, { useState, useCallback } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
    StatusBar
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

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

export default function Notificacoes({ navigation }) {

    const [notificacoes, setNotificacoes] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [atualizando, setAtualizando] = useState(false);
    const [erro, setErro] = useState('');
    const [ehAdmin, setEhAdmin] = useState(false);

    const buscarNotificacoes = async (mostrarCarregamento = true) => {
        try {
            if (mostrarCarregamento) {
                setCarregando(true);
            }

            setErro('');

            const dadosLogin = await AsyncStorage.getItem('UsuarioLogado');

            if (!dadosLogin) {
                setErro('Faça login novamente para visualizar suas notificações.');
                return;
            }

            const usuario = JSON.parse(dadosLogin);

            const tipo = String(
                usuario.usuario?.tipo_usuario ??
                usuario.tipo_usuario ??
                ''
            ).trim().toLowerCase();

            setEhAdmin(tipo === 'admin');

            const token = usuario.token || usuario.usuario?.token;

            if (!token) {
                setErro('Não foi possível encontrar seu token de acesso.');
                return;
            }

            const resposta = await fetch(
                `${enderecoServidor}/notificacoes`,
                {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.message || 'Erro ao carregar notificações.'
                );
            }

            setNotificacoes(
                Array.isArray(dados)
                    ? dados
                    : dados.notificacoes || []
            );

        } catch (error) {
            console.log('Erro ao buscar notificações:', error);
            setErro(error.message || 'Não foi possível carregar as notificações.');
        } finally {
            setCarregando(false);
            setAtualizando(false);
        }
    };

    const marcarComoLida = async (id_notificacao) => {
        const dadosLogin = await AsyncStorage.getItem('UsuarioLogado');

        if (!dadosLogin) return;

        const usuario = JSON.parse(dadosLogin);
        const token = usuario.token || usuario.usuario?.token;

        const resposta = await fetch(
            `${enderecoServidor}/notificacoes/${id_notificacao}/lida`,
            {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (!resposta.ok) {
            throw new Error('Não foi possível marcar a notificação como lida.');
        }

        setNotificacoes(lista =>
            lista.map(item =>
                item.id_notificacao === id_notificacao
                    ? { ...item, lida: true }
                    : item
            )
        );
    };

    const marcarTodasComoLidas = async () => {
        try {
            const dadosLogin = await AsyncStorage.getItem('UsuarioLogado');

            if (!dadosLogin) return;

            const usuario = JSON.parse(dadosLogin);
            const token = usuario.token || usuario.usuario?.token;

            const resposta = await fetch(
                `${enderecoServidor}/notificacoes/marcar-todas-lidas`,
                {
                    method: 'PATCH',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (!resposta.ok) {
                throw new Error('Não foi possível atualizar as notificações.');
            }

            setNotificacoes(lista =>
                lista.map(item => ({ ...item, lida: true }))
            );

        } catch (error) {
            console.log('Erro ao marcar todas como lidas:', error);
        }
    };

    const abrirNotificacao = async (item) => {
        try {
            const lida = item.lida === true || item.lida === 1;

            if (!lida) {
                await marcarComoLida(item.id_notificacao);
            }

            // No perfil administrativo, novas solicitações
            // levam diretamente para o gerenciamento de adoções.
            if (ehAdmin && item.tipo === 'nova_adocao') {
                navigation.navigate('GerenciarAdocoes');
            }

        } catch (error) {
            console.log('Erro ao abrir notificação:', error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            buscarNotificacoes();
        }, [])
    );

    const atualizarLista = () => {
        setAtualizando(true);
        buscarNotificacoes(false);
    };

    const naoLidas = notificacoes.filter(
        item => item.lida === false || item.lida === 0
    ).length;

    const formatarData = (data) => {
        if (!data) return '';

        const dataFormatada = new Date(data);

        if (isNaN(dataFormatada.getTime())) return '';

        return dataFormatada.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const obterIcone = (tipo) => {
        switch (tipo) {
            case 'nova_adocao':
                return {
                    nome: 'volunteer-activism',
                    cor: cores.marromClaro
                };

            case 'adocao_aprovada':
                return {
                    nome: 'check-circle',
                    cor: cores.verde
                };

            case 'adocao_recusada':
                return {
                    nome: 'cancel',
                    cor: cores.vermelho
                };

            default:
                return {
                    nome: 'notifications',
                    cor: cores.marrom
                };
        }
    };

    const renderizarNotificacao = (item) => {
        const icone = obterIcone(item.tipo);

        const lida = item.lida === true || item.lida === 1;

        const ehNovaSolicitacao =
            ehAdmin && item.tipo === 'nova_adocao';

        return (
            <TouchableOpacity
                key={item.id_notificacao}
                style={[
                    estilos.cardNotificacao,
                    !lida && estilos.cardNaoLido
                ]}
                activeOpacity={0.8}
                onPress={() => abrirNotificacao(item)}
            >
                <View style={[
                    estilos.iconeNotificacao,
                    { backgroundColor: `${icone.cor}20` }
                ]}>
                    <MaterialIcons
                        name={icone.nome}
                        size={27}
                        color={icone.cor}
                    />
                </View>

                <View style={estilos.conteudoNotificacao}>

                    <View style={estilos.linhaTitulo}>
                        <Text style={estilos.tituloNotificacao}>
                            {item.titulo}
                        </Text>

                        {!lida && (
                            <View style={estilos.pontoNaoLido} />
                        )}
                    </View>

                    <Text style={estilos.mensagemNotificacao}>
                        {item.mensagem}
                    </Text>

                    {item.nome_animal && (
                        <Text style={estilos.nomeAnimal}>
                            <MaterialIcons
                                name="pets"
                                size={14}
                                color={cores.marromClaro}
                            />{' '}
                            {item.nome_animal}
                        </Text>
                    )}

                    <Text style={estilos.dataNotificacao}>
                        {formatarData(item.data_notificacao)}
                    </Text>

                    {ehNovaSolicitacao && (
                        <View style={estilos.acaoNotificacao}>
                            <Text style={estilos.textoAcao}>
                                Ver solicitação
                            </Text>

                            <MaterialIcons
                                name="arrow-forward"
                                size={16}
                                color={cores.marromClaro}
                            />
                        </View>
                    )}

                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={estilos.container}>

            <StatusBar
                backgroundColor={cores.cabecalho}
                barStyle="dark-content"
            />

            <View style={estilos.cabecalho}>

                <TouchableOpacity
                    style={estilos.botaoVoltar}
                    onPress={() => navigation.goBack()}
                >
                    <MaterialIcons
                        name="arrow-back"
                        size={25}
                        color={cores.marrom}
                    />
                </TouchableOpacity>

                <View style={estilos.tituloCabecalho}>
                    <Text style={estilos.tituloPagina}>
                        Notificações
                    </Text>

                    <Text style={estilos.subtituloPagina}>
                        {ehAdmin
                            ? 'Acompanhe as novas solicitações de adoção'
                            : 'Fique por dentro das novidades das suas adoções'}
                    </Text>
                </View>

                <MaterialIcons
                    name="notifications"
                    size={27}
                    color={cores.marrom}
                />

            </View>

            {ehAdmin && (
                <View style={estilos.avisoAdmin}>
                    <MaterialIcons
                        name="admin-panel-settings"
                        size={22}
                        color={cores.marromClaro}
                    />

                    <Text style={estilos.textoAvisoAdmin}>
                        Aqui você recebe avisos quando um cliente solicita
                        a adoção de um animal.
                    </Text>
                </View>
            )}

            <View style={estilos.resumo}>
                <View>
                    <Text style={estilos.textoResumo}>
                        Você tem
                    </Text>

                    <Text style={estilos.numeroResumo}>
                        {naoLidas} não {naoLidas === 1 ? 'lida' : 'lidas'}
                    </Text>
                </View>

                {naoLidas > 0 && (
                    <TouchableOpacity
                        style={estilos.botaoMarcarTodas}
                        onPress={marcarTodasComoLidas}
                    >
                        <MaterialIcons
                            name="done-all"
                            size={17}
                            color={cores.marrom}
                        />

                        <Text style={estilos.textoMarcarTodas}>
                            Marcar todas como lidas
                        </Text>
                    </TouchableOpacity>
                )}
            </View>

            {carregando ? (
                <View style={estilos.centralizar}>
                    <ActivityIndicator
                        size="large"
                        color={cores.marromClaro}
                    />

                    <Text style={estilos.textoCarregando}>
                        Carregando notificações...
                    </Text>
                </View>

            ) : erro ? (
                <View style={estilos.centralizar}>
                    <MaterialIcons
                        name="error-outline"
                        size={48}
                        color={cores.vermelho}
                    />

                    <Text style={estilos.textoVazio}>
                        {erro}
                    </Text>

                    <TouchableOpacity
                        style={estilos.botaoTentar}
                        onPress={() => buscarNotificacoes()}
                    >
                        <Text style={estilos.textoBotaoTentar}>
                            Tentar novamente
                        </Text>
                    </TouchableOpacity>
                </View>

            ) : (
                <ScrollView
                    contentContainerStyle={estilos.lista}
                    refreshControl={
                        <RefreshControl
                            refreshing={atualizando}
                            onRefresh={atualizarLista}
                            colors={[cores.marromClaro]}
                        />
                    }
                >
                    {notificacoes.length === 0 ? (
                        <View style={estilos.centralizarVazio}>
                            <MaterialIcons
                                name="notifications-none"
                                size={75}
                                color={cores.borda}
                            />

                            <Text style={estilos.tituloVazio}>
                                {ehAdmin
                                    ? 'Nenhuma solicitação por enquanto!'
                                    : 'Tudo tranquilo por aqui!'}
                            </Text>

                            <Text style={estilos.textoVazio}>
                                {ehAdmin
                                    ? 'Quando um cliente solicitar a adoção de um animal, o aviso aparecerá aqui.'
                                    : 'Quando houver novidades sobre suas adoções, elas aparecerão aqui.'}
                            </Text>
                        </View>
                    ) : (
                        notificacoes.map(renderizarNotificacao)
                    )}
                </ScrollView>
            )}

        </View>
    );
}

const estilos = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: cores.fundo
    },

    cabecalho: {
        backgroundColor: cores.cabecalho,
        paddingHorizontal: 18,
        paddingVertical: 18,
        flexDirection: 'row',
        alignItems: 'center',
        elevation: 2
    },

    botaoVoltar: {
        marginRight: 13
    },

    tituloCabecalho: {
        flex: 1
    },

    tituloPagina: {
        fontSize: 22,
        fontWeight: 'bold',
        color: cores.marrom
    },

    subtituloPagina: {
        fontSize: 13,
        color: cores.texto,
        marginTop: 3
    },

    avisoAdmin: {
        backgroundColor: '#F0DFC5',
        marginHorizontal: 15,
        marginTop: 15,
        padding: 13,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10
    },

    textoAvisoAdmin: {
        flex: 1,
        color: cores.texto,
        fontSize: 12,
        lineHeight: 18
    },

    resumo: {
        backgroundColor: cores.branco,
        margin: 15,
        padding: 15,
        borderRadius: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8
    },

    textoResumo: {
        fontSize: 13,
        color: cores.texto
    },

    numeroResumo: {
        fontSize: 17,
        fontWeight: 'bold',
        color: cores.marrom,
        marginTop: 3
    },

    botaoMarcarTodas: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5
    },

    textoMarcarTodas: {
        color: cores.marromClaro,
        fontSize: 12,
        fontWeight: 'bold'
    },

    lista: {
        paddingHorizontal: 15,
        paddingBottom: 25
    },

    cardNotificacao: {
        backgroundColor: cores.branco,
        borderRadius: 14,
        padding: 15,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'flex-start',
        borderWidth: 1,
        borderColor: cores.borda
    },

    cardNaoLido: {
        borderColor: cores.marromClaro,
        backgroundColor: '#FFF5E8'
    },

    iconeNotificacao: {
        width: 48,
        height: 48,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12
    },

    conteudoNotificacao: {
        flex: 1
    },

    linhaTitulo: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },

    tituloNotificacao: {
        flex: 1,
        fontSize: 15,
        fontWeight: 'bold',
        color: cores.marrom
    },

    pontoNaoLido: {
        width: 9,
        height: 9,
        borderRadius: 5,
        backgroundColor: cores.marromClaro,
        marginLeft: 8
    },

    mensagemNotificacao: {
        color: cores.texto,
        fontSize: 13,
        lineHeight: 20,
        marginTop: 7
    },

    nomeAnimal: {
        color: cores.marromClaro,
        fontSize: 12,
        fontWeight: 'bold',
        marginTop: 8
    },

    dataNotificacao: {
        color: '#9A877A',
        fontSize: 11,
        marginTop: 9
    },

    acaoNotificacao: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginTop: 12
    },

    textoAcao: {
        color: cores.marromClaro,
        fontSize: 13,
        fontWeight: 'bold'
    },

    centralizar: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 25
    },

    centralizarVazio: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 30,
        paddingTop: 65
    },

    textoCarregando: {
        color: cores.texto,
        marginTop: 12
    },

    tituloVazio: {
        color: cores.marrom,
        fontWeight: 'bold',
        fontSize: 18,
        marginTop: 15,
        textAlign: 'center'
    },

    textoVazio: {
        color: cores.texto,
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 21,
        marginTop: 10
    },

    botaoTentar: {
        backgroundColor: cores.marromClaro,
        paddingHorizontal: 22,
        paddingVertical: 11,
        borderRadius: 10,
        marginTop: 18
    },

    textoBotaoTentar: {
        color: cores.branco,
        fontWeight: 'bold'
    }

});