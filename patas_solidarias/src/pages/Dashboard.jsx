
import React, { useState, useEffect, useCallback } from 'react';

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    ActivityIndicator,
    RefreshControl,
    useWindowDimensions
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';

import { enderecoServidor } from '../utils';

const cores = {
    fundo: '#FFF8F0',
    cabecalho: '#FFF9F2',
    marrom: '#4F3025',
    texto: '#62463F',
    branco: '#FFFCF8',
    marromClaro: '#A87345',
    borda: '#EAD9C8',
    destaque: '#F7E7D5',
    laranja: '#C17A42',
    verde: '#71834E',
    azul: '#52749A'
};

export default function Dashboard({ navigation }) {

    const { width } = useWindowDimensions();

    const celular = width < 700;
    const telaGrande = width >= 1000;

    const [dados, setDados] = useState(null);
    const [nomeAdmin, setNomeAdmin] = useState('Administrador');
    const [carregando, setCarregando] = useState(true);
    const [atualizando, setAtualizando] = useState(false);
    const [erro, setErro] = useState('');

    const carregarDashboard = useCallback(async (atualizacao = false) => {
        try {
            if (atualizacao) {
                setAtualizando(true);
            } else {
                setCarregando(true);
            }

            setErro('');

            const usuarioSalvo = await AsyncStorage.getItem('UsuarioLogado');

            if (!usuarioSalvo) {
                setErro('Faça login novamente para acessar a dashboard.');
                setDados(null);
                return;
            }

            const dadosLogin = JSON.parse(usuarioSalvo);

            const token = dadosLogin.token;

            const tipoUsuario = String(
                dadosLogin.usuario?.tipo_usuario || ''
            ).toLowerCase();

            setNomeAdmin(
                dadosLogin.usuario?.nome || 'Administrador'
            );

            if (!token) {
                setErro('Token não encontrado. Faça login novamente.');
                setDados(null);
                return;
            }

            if (
                tipoUsuario !== 'administrador' &&
                tipoUsuario !== 'admin'
            ) {
                setErro('Esta área é exclusiva para administradores.');
                setDados(null);
                return;
            }

            const resposta = await fetch(
                `${enderecoServidor}/dashboard`,
                {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    resultado.message ||
                    resultado.error ||
                    'Não foi possível carregar os dados.'
                );
            }

            setDados(resultado);

        } catch (error) {
            console.log('Erro ao carregar dashboard:', error.message);
            setErro(error.message);
        } finally {
            setCarregando(false);
            setAtualizando(false);
        }
    }, []);

    useEffect(() => {
        carregarDashboard();
    }, [carregarDashboard]);

    const resumo = dados?.resumoGeral || {};

    const totalAnimais = Number(resumo.total_animais || 0);
    const totalUsuarios = Number(resumo.total_usuarios || 0);
    const totalAdocoes = Number(resumo.total_adocoes || 0);

    const animaisDisponiveis = Number(
        resumo.animais_disponiveis || 0
    );

    const dataAtual = new Date().toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });

    const formatarData = (data) => {
        if (!data) return 'Data não informada';

        return new Date(data).toLocaleDateString('pt-BR');
    };

    // CARTÕES DE RESUMO
    const CardResumo = ({ titulo, valor, icone, descricao }) => (
        <View
            style={[
                estilos.cardResumo,
                {
                    width: telaGrande
                        ? '23.5%'
                        : '48%'
                }
            ]}
        >
            <View style={estilos.linhaCard}>
                <View style={estilos.iconeCard}>
                    <MaterialIcons
                        name={icone}
                        size={30}
                        color={cores.marromClaro}
                    />
                </View>

                <View style={estilos.infoCard}>
                    <Text style={estilos.valorCard}>
                        {valor}
                    </Text>

                    <Text style={estilos.tituloCard}>
                        {titulo}
                    </Text>

                    <Text style={estilos.descricaoCard}>
                        {descricao}
                    </Text>
                </View>
            </View>
        </View>
    );

    // CABEÇALHO DAS SEÇÕES
    const CabecalhoSecao = ({ titulo, icone }) => (
        <View style={estilos.cabecalhoSecao}>
            <MaterialIcons
                name={icone}
                size={24}
                color={cores.marromClaro}
            />

            <Text style={estilos.tituloSecao}>
                {titulo}
            </Text>
        </View>
    );

    // GRÁFICOS EM LISTA
    const GraficoLista = ({ titulo, lista, campoNome, icone }) => {

        const maiorQuantidade = Math.max(
            ...lista.map(item => Number(item.quantidade || 0)),
            1
        );

        return (
            <View
                style={[
                    estilos.cardSecao,
                    { width: telaGrande ? '48.8%' : '100%' }
                ]}
            >
                <CabecalhoSecao
                    titulo={titulo}
                    icone={icone}
                />

                {lista.length === 0 ? (
                    <Text style={estilos.textoVazio}>
                        Nenhum registro encontrado.
                    </Text>
                ) : (
                    lista.map((item, index) => {

                        const quantidade = Number(
                            item.quantidade || 0
                        );

                        const porcentagem =
                            (quantidade / maiorQuantidade) * 100;

                        const nome =
                            item[campoNome] ||
                            item.status_adocao ||
                            item.status ||
                            'Não informado';

                        return (
                            <View
                                key={index}
                                style={estilos.itemGrafico}
                            >
                                <View style={estilos.linhaGrafico}>
                                    <Text style={estilos.nomeGrafico}>
                                        {nome}
                                    </Text>

                                    <Text style={estilos.quantidadeGrafico}>
                                        {quantidade}
                                    </Text>
                                </View>

                                <View style={estilos.fundoBarra}>
                                    <View
                                        style={[
                                            estilos.barra,
                                            { width: `${porcentagem}%` }
                                        ]}
                                    />
                                </View>
                            </View>
                        );
                    })
                )}
            </View>
        );
    };

    // CARREGAMENTO
    if (carregando) {
        return (
            <View style={estilos.centralizado}>
                <StatusBar
                    backgroundColor={cores.fundo}
                    barStyle="dark-content"
                />

                <ActivityIndicator
                    size="large"
                    color={cores.marromClaro}
                />

                <Text style={estilos.textoCarregando}>
                    Carregando dashboard...
                </Text>
            </View>
        );
    }

    // ERRO
    if (erro && !dados) {
        return (
            <View style={estilos.centralizado}>
                <MaterialIcons
                    name="error-outline"
                    size={55}
                    color={cores.marromClaro}
                />

                <Text style={estilos.tituloErro}>
                    Não foi possível acessar a dashboard
                </Text>

                <Text style={estilos.textoErro}>
                    {erro}
                </Text>

                <TouchableOpacity
                    style={estilos.botaoAtualizar}
                    onPress={() => carregarDashboard()}
                >
                    <MaterialIcons
                        name="refresh"
                        size={20}
                        color={cores.branco}
                    />

                    <Text style={estilos.textoBotao}>
                        Tentar novamente
                    </Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={estilos.container}>

            <StatusBar
                backgroundColor={cores.fundo}
                barStyle="dark-content"
            />

            {/* CABEÇALHO SUPERIOR */}
            <View style={estilos.cabecalho}>

                <TouchableOpacity
                    onPress={() => navigation.openDrawer()}
                    style={estilos.botaoMenu}
                >
                    <MaterialIcons
                        name="menu"
                        size={28}
                        color={cores.marrom}
                    />
                </TouchableOpacity>

                <View style={estilos.infoCabecalho}>
                    <Text style={estilos.nomeProjeto}>
                        🐾 Patas Solidárias
                    </Text>

                    <Text style={estilos.subtituloCabecalho}>
                        Painel administrativo
                    </Text>
                </View>

                <View style={estilos.acoesCabecalho}>
                    {!celular && (
                        <View style={estilos.dataCabecalho}>
                            <MaterialIcons
                                name="calendar-today"
                                size={18}
                                color={cores.marromClaro}
                            />

                            <Text style={estilos.textoData}>
                                {dataAtual}
                            </Text>
                        </View>
                    )}

                    <TouchableOpacity
                        onPress={() => carregarDashboard(true)}
                        style={estilos.botaoRefresh}
                    >
                        <MaterialIcons
                            name="refresh"
                            size={23}
                            color={cores.marrom}
                        />
                    </TouchableOpacity>
                </View>

            </View>

            <ScrollView
                contentContainerStyle={estilos.conteudo}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={atualizando}
                        onRefresh={() => carregarDashboard(true)}
                        colors={[cores.marromClaro]}
                    />
                }
            >

                {/* BOAS-VINDAS */}
                <View style={estilos.boasVindas}>
                    <Text style={estilos.tituloPrincipal}>
                        Olá, {nomeAdmin}! 👋
                    </Text>

                    <Text style={estilos.textoPrincipal}>
                        Que bom ter você por aqui! Juntos, transformamos
                        vidas todos os dias.
                    </Text>

                    {celular && (
                        <Text style={estilos.dataMobile}>
                            {dataAtual}
                        </Text>
                    )}
                </View>

                {/* INDICADORES */}
                <View style={estilos.gradeCards}>

                    <CardResumo
                        titulo="Animais"
                        valor={totalAnimais}
                        icone="pets"
                        descricao="Cadastrados na plataforma"
                    />

                    <CardResumo
                        titulo="Usuários"
                        valor={totalUsuarios}
                        icone="people"
                        descricao="Pessoas cadastradas"
                    />

                    <CardResumo
                        titulo="Adoções"
                        valor={totalAdocoes}
                        icone="favorite"
                        descricao="Registros de adoção"
                    />

                    <CardResumo
                        titulo="Disponíveis"
                        valor={animaisDisponiveis}
                        icone="home"
                        descricao="Animais para adoção"
                    />

                </View>

                {/* ESTATÍSTICAS */}
                <Text style={estilos.tituloGrupo}>
                    <MaterialIcons
                        name="insert-chart"
                        size={22}
                        color={cores.marromClaro}
                    />{' '}
                    Estatísticas gerais
                </Text>

                <View style={estilos.gradeSecoes}>

                    <GraficoLista
                        titulo="Adoções por status"
                        lista={dados?.resumoAdocoes || []}
                        campoNome="status_adocao"
                        icone="favorite"
                    />

                    <GraficoLista
                        titulo="Animais por espécie"
                        lista={dados?.animaisPorEspecie || []}
                        campoNome="especie"
                        icone="pets"
                    />

                </View>

                {/* ÚLTIMAS ADOÇÕES */}
                <Text style={estilos.tituloGrupo}>
                    <MaterialIcons
                        name="favorite"
                        size={22}
                        color={cores.marromClaro}
                    />{' '}
                    Movimentações da plataforma
                </Text>

                <View style={estilos.gradeSecoes}>

                    <View
                        style={[
                            estilos.cardSecao,
                            { width: telaGrande ? '48.8%' : '100%' }
                        ]}
                    >
                        <CabecalhoSecao
                            titulo="Últimas adoções"
                            icone="favorite"
                        />

                        {dados?.ultimasAdocoes?.length > 0 ? (
                            dados.ultimasAdocoes.map((item) => (

                                <View
                                    key={item.id_adocao}
                                    style={estilos.itemLista}
                                >
                                    <View style={estilos.iconeLista}>
                                        <MaterialIcons
                                            name="favorite"
                                            size={22}
                                            color={cores.marromClaro}
                                        />
                                    </View>

                                    <View style={estilos.infoLista}>
                                        <Text style={estilos.nomeLista}>
                                            {item.animal || 'Animal não informado'}
                                        </Text>

                                        <Text style={estilos.detalheLista}>
                                            Adotante: {item.adotante || 'Não informado'}
                                        </Text>

                                        <Text style={estilos.detalheLista}>
                                            Status: {item.status_adocao || 'Não informado'}
                                        </Text>

                                        <Text style={estilos.dataLista}>
                                            {formatarData(item.data_adocao)}
                                        </Text>
                                    </View>
                                </View>

                            ))
                        ) : (
                            <Text style={estilos.textoVazio}>
                                Nenhuma adoção cadastrada.
                            </Text>
                        )}
                    </View>

                    {/* ANIMAIS RECENTES */}
                    <View
                        style={[
                            estilos.cardSecao,
                            { width: telaGrande ? '48.8%' : '100%' }
                        ]}
                    >
                        <CabecalhoSecao
                            titulo="Animais recentes"
                            icone="pets"
                        />

                        {dados?.animaisRecentes?.length > 0 ? (
                            dados.animaisRecentes.map((item) => (

                                <View
                                    key={item.id_animal}
                                    style={estilos.itemLista}
                                >
                                    <View style={estilos.iconeLista}>
                                        <MaterialIcons
                                            name="pets"
                                            size={22}
                                            color={cores.marromClaro}
                                        />
                                    </View>

                                    <View style={estilos.infoLista}>
                                        <Text style={estilos.nomeLista}>
                                            {item.nome}
                                        </Text>

                                        <Text style={estilos.detalheLista}>
                                            Espécie: {item.especie}
                                        </Text>

                                        <Text style={estilos.detalheLista}>
                                            Status: {item.status}
                                        </Text>
                                    </View>

                                    <MaterialIcons
                                        name="chevron-right"
                                        size={24}
                                        color={cores.marromClaro}
                                    />
                                </View>

                            ))
                        ) : (
                            <Text style={estilos.textoVazio}>
                                Nenhum animal cadastrado.
                            </Text>
                        )}
                    </View>

                </View>

                {/* RODAPÉ */}
                <View style={estilos.rodape}>
                    <Text style={estilos.rodapeLogo}>
                        🐾 Patas Solidárias
                    </Text>

                    <Text style={estilos.rodapeTexto}>
                        Amor que acolhe, laços que transformam.
                    </Text>

                    <Text style={estilos.rodapeFinal}>
                        Painel Administrativo • {new Date().getFullYear()}
                    </Text>
                </View>

            </ScrollView>
        </View>
    );
}

const estilos = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: cores.fundo
    },

    // CABEÇALHO
    cabecalho: {
        backgroundColor: cores.cabecalho,
        paddingHorizontal: 20,
        paddingVertical: 15,
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: cores.borda,
        elevation: 2
    },

    botaoMenu: {
        padding: 7,
        borderRadius: 12,
        backgroundColor: cores.destaque
    },

    infoCabecalho: {
        flex: 1,
        marginLeft: 13
    },

    nomeProjeto: {
        fontSize: 19,
        fontWeight: 'bold',
        color: cores.marrom
    },

    subtituloCabecalho: {
        color: cores.texto,
        fontSize: 12,
        marginTop: 3
    },

    acoesCabecalho: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },

    dataCabecalho: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },

    textoData: {
        color: cores.texto,
        fontSize: 12,
        textTransform: 'capitalize'
    },

    botaoRefresh: {
        padding: 10,
        borderWidth: 1,
        borderColor: cores.borda,
        backgroundColor: cores.branco,
        borderRadius: 12
    },

    // CONTEÚDO
    conteudo: {
        padding: 20,
        paddingBottom: 35
    },

    boasVindas: {
        marginBottom: 25
    },

    tituloPrincipal: {
        fontSize: 27,
        fontWeight: 'bold',
        color: cores.marrom
    },

    textoPrincipal: {
        fontSize: 14,
        color: cores.texto,
        marginTop: 6
    },

    dataMobile: {
        fontSize: 12,
        color: cores.marromClaro,
        marginTop: 10,
        textTransform: 'capitalize'
    },

    // CARTÕES
    gradeCards: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 28
    },

    cardResumo: {
        backgroundColor: cores.branco,
        borderRadius: 16,
        padding: 17,
        borderWidth: 1,
        borderColor: cores.borda,
        marginBottom: 13,
        minHeight: 125,
        justifyContent: 'center'
    },

    linhaCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },

    iconeCard: {
        backgroundColor: cores.destaque,
        width: 55,
        height: 55,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center'
    },

    infoCard: {
        flex: 1
    },

    valorCard: {
        fontSize: 29,
        fontWeight: 'bold',
        color: cores.marrom
    },

    tituloCard: {
        fontSize: 14,
        fontWeight: 'bold',
        color: cores.texto,
        marginTop: 2
    },

    descricaoCard: {
        fontSize: 11,
        color: cores.marromClaro,
        marginTop: 4
    },

    // TÍTULOS DE GRUPO
    tituloGrupo: {
        fontSize: 19,
        fontWeight: 'bold',
        color: cores.marrom,
        marginBottom: 15,
        marginTop: 5
    },

    // ORGANIZAÇÃO DAS SEÇÕES
    gradeSecoes: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between'
    },

    cardSecao: {
        backgroundColor: cores.branco,
        padding: 18,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: cores.borda,
        marginBottom: 18
    },

    cabecalhoSecao: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        marginBottom: 18
    },

    tituloSecao: {
        fontSize: 16,
        fontWeight: 'bold',
        color: cores.marrom,
        flex: 1
    },

    // GRÁFICOS
    itemGrafico: {
        marginBottom: 18
    },

    linhaGrafico: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8
    },

    nomeGrafico: {
        fontSize: 14,
        color: cores.texto,
        textTransform: 'capitalize'
    },

    quantidadeGrafico: {
        fontWeight: 'bold',
        color: cores.marrom,
        fontSize: 14
    },

    fundoBarra: {
        height: 10,
        backgroundColor: cores.fundo,
        borderRadius: 20,
        overflow: 'hidden'
    },

    barra: {
        height: '100%',
        backgroundColor: cores.marromClaro,
        borderRadius: 20
    },

    // LISTAS
    itemLista: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: cores.borda,
        paddingVertical: 13
    },

    iconeLista: {
        width: 43,
        height: 43,
        backgroundColor: cores.destaque,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12
    },

    infoLista: {
        flex: 1
    },

    nomeLista: {
        fontSize: 15,
        fontWeight: 'bold',
        color: cores.marrom
    },

    detalheLista: {
        fontSize: 12,
        color: cores.texto,
        marginTop: 4
    },

    dataLista: {
        fontSize: 11,
        color: cores.marromClaro,
        marginTop: 5
    },

    // ESTADOS VAZIOS
    textoVazio: {
        fontSize: 13,
        color: cores.texto,
        textAlign: 'center',
        paddingVertical: 18
    },

    // RODAPÉ
    rodape: {
        backgroundColor: cores.marrom,
        padding: 22,
        borderRadius: 15,
        marginTop: 10,
        alignItems: 'center'
    },

    rodapeLogo: {
        fontSize: 19,
        fontWeight: 'bold',
        color: cores.branco
    },

    rodapeTexto: {
        color: cores.branco,
        fontSize: 12,
        marginTop: 6
    },

    rodapeFinal: {
        color: '#EAD9C8',
        fontSize: 11,
        marginTop: 15
    },

    // CARREGAMENTO E ERROS
    centralizado: {
        flex: 1,
        backgroundColor: cores.fundo,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 25
    },

    textoCarregando: {
        color: cores.marrom,
        fontSize: 16,
        marginTop: 15
    },

    tituloErro: {
        fontSize: 19,
        fontWeight: 'bold',
        color: cores.marrom,
        textAlign: 'center',
        marginTop: 15
    },

    textoErro: {
        color: cores.texto,
        textAlign: 'center',
        marginTop: 10,
        marginBottom: 20
    },

    botaoAtualizar: {
        backgroundColor: cores.marromClaro,
        paddingHorizontal: 22,
        paddingVertical: 12,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },

    textoBotao: {
        color: cores.branco,
        fontWeight: 'bold'
    },

    textoBotao: {
        color: cores.branco,
        fontWeight: 'bold'
    }

});
