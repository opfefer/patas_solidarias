
import React, { useState, useCallback } from 'react';

import {
    View,
    Text,
    Image,
    TouchableOpacity,
    ScrollView,
    TextInput,
    StyleSheet,
    StatusBar,
    ActivityIndicator,
    Modal,
    useWindowDimensions,
    Alert,
    Platform
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';

import { enderecoServidor } from '../utils';

// ==========================================
// CORES
// ==========================================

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
    vermelho: '#B85C50',
    amarelo: '#B17A28'
};

// ==========================================
// TELA GERENCIAR ADOÇÕES
// ==========================================

export default function GerenciarAdocoes() {

    const { width } = useWindowDimensions();
    const celular = width < 700;

    const [adocoes, setAdocoes] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [atualizando, setAtualizando] = useState(false);

    const [pesquisa, setPesquisa] = useState('');
    const [filtro, setFiltro] = useState('Todas');

    const [adocaoSelecionada, setAdocaoSelecionada] = useState(null);
    const [modalDetalhes, setModalDetalhes] = useState(false);

    const [modalConfirmacao, setModalConfirmacao] = useState(false);
    const [acaoSelecionada, setAcaoSelecionada] = useState(null);

    const [processando, setProcessando] = useState(false);

    // ==========================================
    // EXIBIR MENSAGENS
    // ==========================================

    function mostrarMensagem(titulo, mensagem) {

        if (Platform.OS === 'web') {
            window.alert(`${titulo}\n\n${mensagem}`);
        } else {
            Alert.alert(titulo, mensagem);
        }
    }

    // ==========================================
    // OBTER TOKEN
    // ==========================================

    async function obterToken() {

        const dados = await AsyncStorage.getItem('UsuarioLogado');

        if (!dados) {
            throw new Error('Usuário não encontrado. Faça login novamente.');
        }

        const dadosLogin = JSON.parse(dados);

        const token =
            dadosLogin.token ||
            dadosLogin.usuario?.token;

        if (!token) {
            throw new Error('Token de autenticação não encontrado.');
        }

        return token;
    }

    // ==========================================
    // CARREGAR ADOÇÕES
    // ==========================================

    const carregarAdocoes = useCallback(async (mostrarCarregamento = true) => {

        try {

            if (mostrarCarregamento) {
                setCarregando(true);
            }

            const token = await obterToken();

            const resposta = await fetch(
                `${enderecoServidor}/adocoes`,
                {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const dados = await resposta.json();

            // ==========================================
            // DIAGNÓSTICO DA API
            // ==========================================

            console.log('================================');
            console.log('STATUS DA API:', resposta.status);
            console.log('RESPOSTA DA API:', dados);
            console.log('================================');

            if (!resposta.ok) {
                throw new Error(
                    dados.message ||
                    dados.error ||
                    `Erro HTTP ${resposta.status} ao carregar adoções.`
                );
            }

            // A rota GET /adocoes retorna um array diretamente.
            if (!Array.isArray(dados)) {

                console.error(
                    'Formato inesperado da resposta:',
                    dados
                );

                throw new Error(
                    'A API não retornou uma lista de adoções. Confira o backend.'
                );
            }

            setAdocoes(dados);

            console.log(
                'Quantidade de adoções carregadas:',
                dados.length
            );

        } catch (error) {

            console.error('Erro ao carregar adoções:', error);

            mostrarMensagem(
                'Erro ao carregar adoções',
                error.message
            );

            if (mostrarCarregamento) {
                setAdocoes([]);
            }

        } finally {

            setCarregando(false);
            setAtualizando(false);
        }

    }, []);

    // ==========================================
    // ATUALIZAR AO ENTRAR NA TELA
    // ==========================================

    useFocusEffect(
        useCallback(() => {

            carregarAdocoes();

        }, [carregarAdocoes])
    );

    // ==========================================
    // ATUALIZAR MANUALMENTE
    // ==========================================

    async function atualizarLista() {

        setAtualizando(true);

        await carregarAdocoes(false);
    }

    // ==========================================
    // CONTADORES
    // ==========================================

    const total = adocoes.length;

    const pendentes = adocoes.filter(
        item => String(item.status_adocao).toLowerCase() === 'pendente'
    ).length;

    const aprovadas = adocoes.filter(
        item => String(item.status_adocao).toLowerCase() === 'aprovada'
    ).length;

    const recusadas = adocoes.filter(
        item => String(item.status_adocao).toLowerCase() === 'recusada'
    ).length;

    // ==========================================
    // FILTRAR ADOÇÕES
    // ==========================================

    const adocoesFiltradas = adocoes.filter(item => {

        const termo = pesquisa.toLowerCase();

        const correspondePesquisa =
            String(item.nome_animal || '').toLowerCase().includes(termo) ||
            String(item.nome_usuario || '').toLowerCase().includes(termo) ||
            String(item.email || '').toLowerCase().includes(termo) ||
            String(item.id_adocao || '').includes(termo);

        const status = String(item.status_adocao || '').toLowerCase();

        const correspondeFiltro =
            filtro === 'Todas' ||
            status === filtro.toLowerCase();

        return correspondePesquisa && correspondeFiltro;

    });

    // ==========================================
    // FORMATAR DATA
    // ==========================================

    function formatarData(data) {

        if (!data) {
            return 'Data não informada';
        }

        const dataFormatada = new Date(data);

        if (isNaN(dataFormatada.getTime())) {
            return 'Data não informada';
        }

        return dataFormatada.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // ==========================================
    // COR DO STATUS
    // ==========================================

    function obterCorStatus(status) {

        const valor = String(status || '').toLowerCase();

        if (valor === 'aprovada') {
            return cores.verde;
        }

        if (valor === 'recusada') {
            return cores.vermelho;
        }

        return cores.amarelo;
    }

    // ==========================================
    // ABRIR DETALHES
    // ==========================================

    function abrirDetalhes(item) {

        setAdocaoSelecionada(item);
        setModalDetalhes(true);
    }

    // ==========================================
    // ABRIR CONFIRMAÇÃO
    // ==========================================

    function abrirConfirmacao(item, acao) {

        setAdocaoSelecionada(item);
        setAcaoSelecionada(acao);
        setModalConfirmacao(true);
    }

    // ==========================================
    // APROVAR OU RECUSAR ADOÇÃO
    // ==========================================

    async function atualizarStatus() {

        if (!adocaoSelecionada || !acaoSelecionada) {
            return;
        }

        try {

            setProcessando(true);

            const token = await obterToken();

            const novoStatus =
                acaoSelecionada === 'aprovar'
                    ? 'Aprovada'
                    : 'Recusada';

            const resposta = await fetch(
                `${enderecoServidor}/adocoes/${adocaoSelecionada.id_adocao}`,
                {
                    method: 'PATCH',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        status_adocao: novoStatus
                    })
                }
            );

            const dados = await resposta.json();

            console.log('STATUS ATUALIZAÇÃO:', resposta.status);
            console.log('RESPOSTA ATUALIZAÇÃO:', dados);

            if (!resposta.ok) {
                throw new Error(
                    dados.message ||
                    dados.error ||
                    'Não foi possível atualizar a adoção.'
                );
            }

            setModalConfirmacao(false);
            setModalDetalhes(false);

            setAdocaoSelecionada(null);
            setAcaoSelecionada(null);

            mostrarMensagem('Sucesso', dados.message || 'Status atualizado com sucesso!');

            await carregarAdocoes(false);

        } catch (error) {

            console.error('Erro ao atualizar adoção:', error);

            mostrarMensagem('Erro', error.message);

        } finally {

            setProcessando(false);
        }
    }

    // ==========================================
    // COMPONENTE DE CONTADOR
    // ==========================================

    function CartaoContador({ titulo, quantidade, cor, icone }) {

        return (
            <View style={estilos.cartaoContador}>

                <View style={[
                    estilos.iconeContador,
                    { backgroundColor: cor + '20' }
                ]}>
                    <MaterialIcons
                        name={icone}
                        size={25}
                        color={cor}
                    />
                </View>

                <View style={{ flex: 1 }}>

                    <Text style={estilos.numeroContador}>
                        {quantidade}
                    </Text>

                    <Text style={estilos.tituloContador}>
                        {titulo}
                    </Text>

                </View>

            </View>
        );
    }

    // ==========================================
    // COMPONENTE DE FILTRO
    // ==========================================

    function BotaoFiltro({ titulo }) {

        const selecionado = filtro === titulo;

        return (
            <TouchableOpacity
                style={[
                    estilos.botaoFiltro,
                    selecionado && estilos.botaoFiltroSelecionado
                ]}
                onPress={() => setFiltro(titulo)}
            >

                <Text style={[
                    estilos.textoFiltro,
                    selecionado && estilos.textoFiltroSelecionado
                ]}>
                    {titulo}
                </Text>

            </TouchableOpacity>
        );
    }

    // ==========================================
    // CARTÃO DE ADOÇÃO
    // ==========================================

    function CartaoAdocao({ item }) {

        const status = String(item.status_adocao || 'Pendente');

        const pendente = status.toLowerCase() === 'pendente';

        return (

            <View style={estilos.cartaoAdocao}>

                <View style={estilos.cabecalhoCartao}>

                    <Text style={estilos.numeroAdocao}>
                        Solicitação #{item.id_adocao}
                    </Text>

                    <View style={[
                        estilos.badgeStatus,
                        { backgroundColor: obterCorStatus(status) + '20' }
                    ]}>

                        <View style={[
                            estilos.pontoStatus,
                            { backgroundColor: obterCorStatus(status) }
                        ]} />

                        <Text style={[
                            estilos.textoStatus,
                            { color: obterCorStatus(status) }
                        ]}>
                            {status}
                        </Text>

                    </View>

                </View>

                <View style={estilos.informacoesAnimal}>

                    {item.imagem ? (

                        <Image
                            source={{ uri: item.imagem }}
                            style={estilos.imagemAnimal}
                            resizeMode="cover"
                        />

                    ) : (

                        <View style={[
                            estilos.imagemAnimal,
                            estilos.imagemVazia
                        ]}>
                            <MaterialIcons
                                name="pets"
                                size={35}
                                color={cores.marromClaro}
                            />
                        </View>

                    )}

                    <View style={estilos.dadosAnimal}>

                        <Text style={estilos.nomeAnimal}>
                            {item.nome_animal || 'Animal não identificado'}
                        </Text>

                        <Text style={estilos.informacaoSecundaria}>
                            {item.especie || 'Espécie não informada'}
                        </Text>

                        <Text style={estilos.informacaoSecundaria}>
                            {item.raca || 'Raça não informada'}
                        </Text>

                    </View>

                </View>

                <View style={estilos.linhaDivisoria} />

                <View style={estilos.linhaInformacao}>

                    <MaterialIcons
                        name="person"
                        size={19}
                        color={cores.marromClaro}
                    />

                    <View style={{ flex: 1 }}>

                        <Text style={estilos.rotulo}>
                            Solicitante
                        </Text>

                        <Text style={estilos.valor}>
                            {item.nome_usuario || 'Usuário não identificado'}
                        </Text>

                    </View>

                </View>

                <View style={estilos.linhaInformacao}>

                    <MaterialIcons
                        name="email"
                        size={18}
                        color={cores.marromClaro}
                    />

                    <View style={{ flex: 1 }}>

                        <Text style={estilos.rotulo}>
                            E-mail
                        </Text>

                        <Text style={estilos.valor}>
                            {item.email || 'Não informado'}
                        </Text>

                    </View>

                </View>

                <View style={estilos.linhaInformacao}>

                    <MaterialIcons
                        name="calendar-today"
                        size={18}
                        color={cores.marromClaro}
                    />

                    <View style={{ flex: 1 }}>

                        <Text style={estilos.rotulo}>
                            Data da solicitação
                        </Text>

                        <Text style={estilos.valor}>
                            {formatarData(item.data_adocao)}
                        </Text>

                    </View>

                </View>

                <View style={estilos.botoesCartao}>

                    <TouchableOpacity
                        style={estilos.botaoDetalhes}
                        onPress={() => abrirDetalhes(item)}
                    >

                        <MaterialIcons
                            name="visibility"
                            size={19}
                            color={cores.marrom}
                        />

                        <Text style={estilos.textoBotaoDetalhes}>
                            Detalhes
                        </Text>

                    </TouchableOpacity>

                    {pendente && (

                        <View style={estilos.botoesAcao}>

                            <TouchableOpacity
                                style={estilos.botaoRecusar}
                                onPress={() => abrirConfirmacao(item, 'recusar')}
                            >

                                <MaterialIcons
                                    name="close"
                                    size={19}
                                    color={cores.vermelho}
                                />

                            </TouchableOpacity>

                            <TouchableOpacity
                                style={estilos.botaoAprovar}
                                onPress={() => abrirConfirmacao(item, 'aprovar')}
                            >

                                <MaterialIcons
                                    name="check"
                                    size={19}
                                    color={cores.branco}
                                />

                                <Text style={estilos.textoBotaoAprovar}>
                                    Aprovar
                                </Text>

                            </TouchableOpacity>

                        </View>

                    )}

                </View>

            </View>
        );
    }

    // ==========================================
    // CARREGAMENTO
    // ==========================================

    if (carregando) {

        return (

            <View style={estilos.carregamento}>

                <StatusBar backgroundColor={cores.cabecalho} />

                <ActivityIndicator
                    size="large"
                    color={cores.marromClaro}
                />

                <Text style={estilos.textoCarregamento}>
                    Carregando adoções...
                </Text>

            </View>

        );
    }

    // ==========================================
    // TELA PRINCIPAL
    // ==========================================

    return (

        <View style={estilos.container}>

            <StatusBar
                backgroundColor={cores.cabecalho}
                barStyle="dark-content"
            />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={estilos.conteudo}
            >

                <View style={estilos.cabecalho}>

                    <View style={{ flex: 1 }}>

                        <Text style={estilos.titulo}>
                            Gerenciar Adoções
                        </Text>

                        <Text style={estilos.subtitulo}>
                            Acompanhe e gerencie as solicitações de adoção.
                        </Text>

                    </View>

                    <TouchableOpacity
                        style={estilos.botaoAtualizar}
                        onPress={atualizarLista}
                        disabled={atualizando}
                    >

                        {atualizando ? (
                            <ActivityIndicator color={cores.marrom} />
                        ) : (
                            <MaterialIcons
                                name="refresh"
                                size={24}
                                color={cores.marrom}
                            />
                        )}

                    </TouchableOpacity>

                </View>

                <View style={estilos.secao}>

                    <Text style={estilos.tituloSecao}>
                        Visão geral
                    </Text>

                    <View style={[
                        estilos.gradeContadores,
                        celular && estilos.gradeContadoresCelular
                    ]}>

                        <CartaoContador
                            titulo="Total"
                            quantidade={total}
                            cor={cores.marromClaro}
                            icone="pets"
                        />

                        <CartaoContador
                            titulo="Pendentes"
                            quantidade={pendentes}
                            cor={cores.amarelo}
                            icone="schedule"
                        />

                        <CartaoContador
                            titulo="Aprovadas"
                            quantidade={aprovadas}
                            cor={cores.verde}
                            icone="check-circle"
                        />

                        <CartaoContador
                            titulo="Recusadas"
                            quantidade={recusadas}
                            cor={cores.vermelho}
                            icone="cancel"
                        />

                    </View>

                </View>

                <View style={estilos.secao}>

                    <Text style={estilos.tituloSecao}>
                        Solicitações cadastradas
                    </Text>

                    <View style={estilos.campoPesquisa}>

                        <MaterialIcons
                            name="search"
                            size={23}
                            color={cores.marromClaro}
                        />

                        <TextInput
                            style={estilos.inputPesquisa}
                            placeholder="Pesquisar animal ou solicitante..."
                            placeholderTextColor="#A58D7C"
                            value={pesquisa}
                            onChangeText={setPesquisa}
                        />

                        {pesquisa.length > 0 && (

                            <TouchableOpacity
                                onPress={() => setPesquisa('')}
                            >
                                <MaterialIcons
                                    name="close"
                                    size={21}
                                    color={cores.marromClaro}
                                />
                            </TouchableOpacity>

                        )}

                    </View>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={estilos.filtros}
                    >

                        <BotaoFiltro titulo="Todas" />
                        <BotaoFiltro titulo="Pendente" />
                        <BotaoFiltro titulo="Aprovada" />
                        <BotaoFiltro titulo="Recusada" />

                    </ScrollView>

                    <Text style={estilos.resultadoPesquisa}>
                        {adocoesFiltradas.length} solicitação(ões) encontrada(s)
                    </Text>

                </View>

                <View style={estilos.listaAdocoes}>

                    {adocoesFiltradas.length > 0 ? (

                        adocoesFiltradas.map(item => (

                            <CartaoAdocao
                                key={item.id_adocao}
                                item={item}
                            />

                        ))

                    ) : (

                        <View style={estilos.semResultados}>

                            <MaterialIcons
                                name="pets"
                                size={55}
                                color={cores.marromClaro}
                            />

                            <Text style={estilos.tituloSemResultados}>
                                Nenhuma adoção encontrada
                            </Text>

                            <Text style={estilos.textoSemResultados}>
                                Não encontramos solicitações com esses critérios.
                            </Text>

                        </View>

                    )}

                </View>

            </ScrollView>

            {/* MODAL DE DETALHES */}

            <Modal
                visible={modalDetalhes}
                transparent
                animationType="fade"
                onRequestClose={() => setModalDetalhes(false)}
            >

                <View style={estilos.fundoModal}>

                    <View style={estilos.modal}>

                        <View style={estilos.cabecalhoModal}>

                            <Text style={estilos.tituloModal}>
                                Detalhes da adoção
                            </Text>

                            <TouchableOpacity
                                onPress={() => setModalDetalhes(false)}
                            >
                                <MaterialIcons
                                    name="close"
                                    size={25}
                                    color={cores.marrom}
                                />
                            </TouchableOpacity>

                        </View>

                        {adocaoSelecionada && (

                            <ScrollView
                                showsVerticalScrollIndicator={false}
                            >

                                {adocaoSelecionada.imagem ? (

                                    <Image
                                        source={{
                                            uri: adocaoSelecionada.imagem
                                        }}
                                        style={estilos.imagemDetalhes}
                                        resizeMode="cover"
                                    />

                                ) : (

                                    <View style={[
                                        estilos.imagemDetalhes,
                                        estilos.imagemVazia
                                    ]}>
                                        <MaterialIcons
                                            name="pets"
                                            size={50}
                                            color={cores.marromClaro}
                                        />
                                    </View>

                                )}

                                <Text style={estilos.nomeAnimalDetalhes}>
                                    {adocaoSelecionada.nome_animal}
                                </Text>

                                <View style={estilos.linhaDivisoria} />

                                <Text style={estilos.tituloGrupo}>
                                    Informações do animal
                                </Text>

                                <Text style={estilos.textoDetalhes}>
                                    Espécie: {adocaoSelecionada.especie || 'Não informada'}
                                </Text>

                                <Text style={estilos.textoDetalhes}>
                                    Raça: {adocaoSelecionada.raca || 'Não informada'}
                                </Text>

                                <Text style={estilos.textoDetalhes}>
                                    ID do animal: {adocaoSelecionada.id_animal}
                                </Text>

                                <View style={estilos.linhaDivisoria} />

                                <Text style={estilos.tituloGrupo}>
                                    Informações do solicitante
                                </Text>

                                <Text style={estilos.textoDetalhes}>
                                    Nome: {adocaoSelecionada.nome_usuario || 'Não informado'}
                                </Text>

                                <Text style={estilos.textoDetalhes}>
                                    E-mail: {adocaoSelecionada.email || 'Não informado'}
                                </Text>

                                <Text style={estilos.textoDetalhes}>
                                    Telefone: {adocaoSelecionada.telefone || 'Não informado'}
                                </Text>

                                <View style={estilos.linhaDivisoria} />

                                <Text style={estilos.tituloGrupo}>
                                    Solicitação
                                </Text>

                                <Text style={estilos.textoDetalhes}>
                                    Número: #{adocaoSelecionada.id_adocao}
                                </Text>

                                <Text style={estilos.textoDetalhes}>
                                    Data: {formatarData(adocaoSelecionada.data_adocao)}
                                </Text>

                                <View style={estilos.linhaInformacaoModal}>

                                    <Text style={estilos.textoDetalhes}>
                                        Status:
                                    </Text>

                                    <Text style={[
                                        estilos.textoStatusModal,
                                        { color: obterCorStatus(adocaoSelecionada.status_adocao) }
                                    ]}>
                                        {adocaoSelecionada.status_adocao}
                                    </Text>

                                </View>

                                {String(adocaoSelecionada.status_adocao).toLowerCase() === 'pendente' && (

                                    <View style={estilos.botoesModal}>

                                        <TouchableOpacity
                                            style={estilos.botaoRecusarModal}
                                            onPress={() => {
                                                setModalDetalhes(false);
                                                abrirConfirmacao(adocaoSelecionada, 'recusar');
                                            }}
                                        >

                                            <Text style={estilos.textoBotaoRecusarModal}>
                                                Recusar
                                            </Text>

                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={estilos.botaoAprovarModal}
                                            onPress={() => {
                                                setModalDetalhes(false);
                                                abrirConfirmacao(adocaoSelecionada, 'aprovar');
                                            }}
                                        >

                                            <Text style={estilos.textoBotaoAprovar}>
                                                Aprovar adoção
                                            </Text>

                                        </TouchableOpacity>

                                    </View>

                                )}

                            </ScrollView>

                        )}

                    </View>

                </View>

            </Modal>

            {/* MODAL DE CONFIRMAÇÃO */}

            <Modal
                visible={modalConfirmacao}
                transparent
                animationType="fade"
                onRequestClose={() => {
                    if (!processando) {
                        setModalConfirmacao(false);
                    }
                }}
            >

                <View style={estilos.fundoModal}>

                    <View style={estilos.modalConfirmacao}>

                        <View style={estilos.iconeConfirmacao}>

                            <MaterialIcons
                                name={
                                    acaoSelecionada === 'aprovar'
                                        ? 'check-circle'
                                        : 'cancel'
                                }
                                size={45}
                                color={
                                    acaoSelecionada === 'aprovar'
                                        ? cores.verde
                                        : cores.vermelho
                                }
                            />

                        </View>

                        <Text style={estilos.tituloConfirmacao}>
                            {acaoSelecionada === 'aprovar'
                                ? 'Aprovar adoção?'
                                : 'Recusar adoção?'}
                        </Text>

                        <Text style={estilos.textoConfirmacao}>
                            {acaoSelecionada === 'aprovar'
                                ? `Deseja aprovar a adoção de ${adocaoSelecionada?.nome_animal}? O status do animal será alterado para Adotado.`
                                : `Deseja realmente recusar a solicitação de adoção de ${adocaoSelecionada?.nome_animal}?`}
                        </Text>

                        <View style={estilos.botoesConfirmacao}>

                            <TouchableOpacity
                                style={estilos.botaoCancelar}
                                disabled={processando}
                                onPress={() => setModalConfirmacao(false)}
                            >

                                <Text style={estilos.textoBotaoCancelar}>
                                    Cancelar
                                </Text>

                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    estilos.botaoConfirmar,
                                    {
                                        backgroundColor:
                                            acaoSelecionada === 'aprovar'
                                                ? cores.verde
                                                : cores.vermelho
                                    }
                                ]}
                                disabled={processando}
                                onPress={atualizarStatus}
                            >

                                {processando ? (

                                    <ActivityIndicator color={cores.branco} />

                                ) : (

                                    <Text style={estilos.textoBotaoConfirmar}>
                                        Confirmar
                                    </Text>

                                )}

                            </TouchableOpacity>

                        </View>

                    </View>

                </View>

            </Modal>

        </View>

    );
}

// ==========================================
// ESTILIZAÇÃO
// ==========================================

const estilos = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: cores.fundo
    },

    conteudo: {
        paddingBottom: 35
    },

    carregamento: {
        flex: 1,
        backgroundColor: cores.fundo,
        alignItems: 'center',
        justifyContent: 'center'
    },

    textoCarregamento: {
        marginTop: 12,
        color: cores.marrom,
        fontSize: 15,
        fontWeight: '600'
    },

    cabecalho: {
        backgroundColor: cores.cabecalho,
        paddingHorizontal: 25,
        paddingVertical: 27,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },

    titulo: {
        fontSize: 25,
        fontWeight: 'bold',
        color: cores.marrom
    },

    subtitulo: {
        color: cores.texto,
        fontSize: 14,
        marginTop: 6,
        lineHeight: 20
    },

    botaoAtualizar: {
        width: 43,
        height: 43,
        borderRadius: 13,
        backgroundColor: cores.branco,
        alignItems: 'center',
        justifyContent: 'center'
    },

    secao: {
        paddingHorizontal: 22,
        marginTop: 25
    },

    tituloSecao: {
        fontSize: 19,
        fontWeight: 'bold',
        color: cores.marrom,
        marginBottom: 15
    },

    gradeContadores: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12
    },

    gradeContadoresCelular: {
        justifyContent: 'space-between'
    },

    cartaoContador: {
        flex: 1,
        minWidth: 140,
        backgroundColor: cores.branco,
        borderRadius: 15,
        padding: 15,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderWidth: 1,
        borderColor: cores.borda
    },

    iconeContador: {
        width: 43,
        height: 43,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center'
    },

    numeroContador: {
        color: cores.marrom,
        fontSize: 23,
        fontWeight: 'bold'
    },

    tituloContador: {
        color: cores.texto,
        fontSize: 12,
        marginTop: 2
    },

    campoPesquisa: {
        height: 49,
        backgroundColor: cores.branco,
        borderWidth: 1,
        borderColor: cores.borda,
        borderRadius: 12,
        paddingHorizontal: 13,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9
    },

    inputPesquisa: {
        flex: 1,
        color: cores.marrom,
        fontSize: 14,
        outlineStyle: 'none'
    },

    filtros: {
        flexDirection: 'row',
        gap: 9,
        paddingVertical: 15
    },

    botaoFiltro: {
        paddingHorizontal: 17,
        paddingVertical: 9,
        borderRadius: 20,
        backgroundColor: cores.branco,
        borderWidth: 1,
        borderColor: cores.borda
    },

    botaoFiltroSelecionado: {
        backgroundColor: cores.marrom,
        borderColor: cores.marrom
    },

    textoFiltro: {
        fontSize: 13,
        color: cores.texto,
        fontWeight: '600'
    },

    textoFiltroSelecionado: {
        color: cores.branco
    },

    resultadoPesquisa: {
        color: cores.texto,
        fontSize: 12,
        marginBottom: 5
    },

    listaAdocoes: {
        paddingHorizontal: 22,
        marginTop: 10,
        gap: 16
    },

    cartaoAdocao: {
        backgroundColor: cores.branco,
        borderRadius: 17,
        padding: 17,
        borderWidth: 1,
        borderColor: cores.borda,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 5,
        shadowOffset: {
            width: 0,
            height: 2
        }
    },

    cabecalhoCartao: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        gap: 8
    },

    numeroAdocao: {
        fontSize: 14,
        fontWeight: 'bold',
        color: cores.marrom
    },

    badgeStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 11,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6
    },

    pontoStatus: {
        width: 7,
        height: 7,
        borderRadius: 5
    },

    textoStatus: {
        fontSize: 11,
        fontWeight: 'bold'
    },

    informacoesAnimal: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15
    },

    imagemAnimal: {
        width: 88,
        height: 88,
        borderRadius: 13,
        backgroundColor: cores.destaque
    },

    imagemVazia: {
        alignItems: 'center',
        justifyContent: 'center'
    },

    dadosAnimal: {
        flex: 1,
        gap: 4
    },

    nomeAnimal: {
        fontSize: 19,
        fontWeight: 'bold',
        color: cores.marrom
    },

    informacaoSecundaria: {
        fontSize: 13,
        color: cores.texto
    },

    linhaDivisoria: {
        height: 1,
        backgroundColor: cores.borda,
        marginVertical: 15
    },

    linhaInformacao: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 13
    },

    rotulo: {
        fontSize: 11,
        color: '#967B68'
    },

    valor: {
        fontSize: 13,
        color: cores.marrom,
        fontWeight: '600',
        marginTop: 2
    },

    botoesCartao: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
        gap: 10
    },

    botaoDetalhes: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 10,
        backgroundColor: cores.destaque
    },

    textoBotaoDetalhes: {
        color: cores.marrom,
        fontSize: 12,
        fontWeight: 'bold'
    },

    botoesAcao: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },

    botaoRecusar: {
        width: 40,
        height: 39,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: cores.vermelho,
        alignItems: 'center',
        justifyContent: 'center'
    },

    botaoAprovar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: 13,
        paddingVertical: 10,
        backgroundColor: cores.verde,
        borderRadius: 10
    },

    textoBotaoAprovar: {
        color: cores.branco,
        fontWeight: 'bold',
        fontSize: 12
    },

    semResultados: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 50,
        backgroundColor: cores.branco,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: cores.borda,
        paddingHorizontal: 20
    },

    tituloSemResultados: {
        fontSize: 17,
        color: cores.marrom,
        fontWeight: 'bold',
        marginTop: 15
    },

    textoSemResultados: {
        fontSize: 13,
        color: cores.texto,
        textAlign: 'center',
        marginTop: 7
    },

    fundoModal: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.48)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 18
    },

    modal: {
        width: '100%',
        maxWidth: 520,
        maxHeight: '90%',
        backgroundColor: cores.branco,
        borderRadius: 20,
        padding: 22
    },

    cabecalhoModal: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 17
    },

    tituloModal: {
        fontSize: 20,
        fontWeight: 'bold',
        color: cores.marrom
    },

    imagemDetalhes: {
        width: '100%',
        height: 190,
        borderRadius: 14,
        backgroundColor: cores.destaque
    },

    nomeAnimalDetalhes: {
        fontSize: 21,
        color: cores.marrom,
        fontWeight: 'bold',
        marginTop: 15
    },

    tituloGrupo: {
        fontSize: 15,
        fontWeight: 'bold',
        color: cores.marrom,
        marginBottom: 10
    },

    textoDetalhes: {
        fontSize: 13,
        color: cores.texto,
        marginBottom: 9,
        lineHeight: 19
    },

    linhaInformacaoModal: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        marginTop: 5
    },

    textoStatusModal: {
        fontSize: 13,
        fontWeight: 'bold'
    },

    botoesModal: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 20,
        marginBottom: 5
    },

    botaoRecusarModal: {
        flex: 1,
        padding: 13,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: cores.vermelho,
        alignItems: 'center'
    },

    textoBotaoRecusarModal: {
        color: cores.vermelho,
        fontWeight: 'bold'
    },

    botaoAprovarModal: {
        flex: 1,
        padding: 13,
        borderRadius: 10,
        backgroundColor: cores.verde,
        alignItems: 'center'
    },

    modalConfirmacao: {
        width: '100%',
        maxWidth: 390,
        backgroundColor: cores.branco,
        borderRadius: 20,
        padding: 25,
        alignItems: 'center'
    },

    iconeConfirmacao: {
        marginBottom: 12
    },

    tituloConfirmacao: {
        fontSize: 21,
        color: cores.marrom,
        fontWeight: 'bold',
        textAlign: 'center'
    },

    textoConfirmacao: {
        color: cores.texto,
        fontSize: 14,
        lineHeight: 21,
        textAlign: 'center',
        marginTop: 12
    },

    botoesConfirmacao: {
        flexDirection: 'row',
        width: '100%',
        gap: 10,
        marginTop: 23
    },

    botaoCancelar: {
        flex: 1,
        padding: 13,
        backgroundColor: cores.destaque,
        borderRadius: 10,
        alignItems: 'center'
    },

    textoBotaoCancelar: {
        color: cores.marrom,
        fontWeight: 'bold'
    },

    botaoConfirmar: {
        flex: 1,
        padding: 13,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center'
    },

    textoBotaoConfirmar: {
        color: cores.branco,
        fontWeight: 'bold'
    }

});