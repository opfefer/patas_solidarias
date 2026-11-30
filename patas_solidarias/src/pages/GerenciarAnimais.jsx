
import React, { useState, useCallback } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Image,
    StyleSheet,
    StatusBar,
    ActivityIndicator,
    Alert,
    Modal,
    KeyboardAvoidingView,
    Platform,
    useWindowDimensions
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

const formularioInicial = {
    nome: '',
    especie: '',
    raca: '',
    localizacao: '',
    idade: '',
    porte: '',
    descricao: '',
    status: 'Disponível',
    imagem: ''
};

// COMPONENTE DE FILTRO
function BotaoFiltro({ titulo, selecionado, aoPressionar }) {
    return (
        <TouchableOpacity
            style={[
                estilos.botaoFiltro,
                selecionado && estilos.botaoFiltroSelecionado
            ]}
            onPress={aoPressionar}
        >
            <Text
                style={[
                    estilos.textoFiltro,
                    selecionado && estilos.textoFiltroSelecionado
                ]}
            >
                {titulo}
            </Text>
        </TouchableOpacity>
    );
}

// COMPONENTE DE CAMPO DO FORMULÁRIO
function CampoFormulario({
    titulo,
    campo,
    placeholder,
    multiline = false,
    teclado = 'default',
    formulario,
    alterarCampo
}) {
    return (
        <View style={estilos.grupoCampo}>
            <Text style={estilos.labelCampo}>
                {titulo}
            </Text>

            <TextInput
                style={[
                    estilos.input,
                    multiline && estilos.inputMultiline
                ]}
                value={String(formulario[campo] ?? '')}
                onChangeText={valor => alterarCampo(campo, valor)}
                placeholder={placeholder}
                placeholderTextColor="#A9998D"
                multiline={multiline}
                keyboardType={teclado}
                textAlignVertical={multiline ? 'top' : 'center'}
                blurOnSubmit={false}
            />
        </View>
    );
}

// CARD DO ANIMAL
function CardAnimal({ animal, abrirEdicao, confirmarExclusao }) {
    return (
        <View style={estilos.cardAnimal}>

            {animal.imagem ? (
                <Image
                    source={{ uri: animal.imagem }}
                    style={estilos.imagemAnimal}
                    resizeMode="cover"
                />
            ) : (
                <View style={estilos.imagemVazia}>
                    <MaterialIcons
                        name="pets"
                        size={45}
                        color={cores.marromClaro}
                    />

                    <Text style={estilos.textoSemImagem}>
                        Sem imagem
                    </Text>
                </View>
            )}

            <View style={estilos.conteudoCard}>

                <View style={estilos.linhaTitulo}>
                    <Text
                        style={estilos.nomeAnimal}
                        numberOfLines={1}
                    >
                        {animal.nome}
                    </Text>

                    <View
                        style={[
                            estilos.statusAnimal,
                            String(animal.status || '')
                                .toLowerCase()
                                .includes('dispon')
                                ? estilos.statusDisponivel
                                : estilos.statusOutro
                        ]}
                    >
                        <Text style={estilos.textoStatus}>
                            {animal.status || 'Sem status'}
                        </Text>
                    </View>
                </View>

                <Text style={estilos.infoAnimal}>
                    {animal.especie || 'Espécie não informada'}
                    {animal.raca ? ` • ${animal.raca}` : ''}
                </Text>

                <View style={estilos.detalhesAnimal}>
                    <View style={estilos.detalhe}>
                        <MaterialIcons
                            name="cake"
                            size={16}
                            color={cores.marromClaro}
                        />

                        <Text style={estilos.textoDetalhe}>
                            {animal.idade || 'Idade não informada'}
                        </Text>
                    </View>

                    <View style={estilos.detalhe}>
                        <MaterialIcons
                            name="straighten"
                            size={16}
                            color={cores.marromClaro}
                        />

                        <Text style={estilos.textoDetalhe}>
                            {animal.porte || 'Porte não informado'}
                        </Text>
                    </View>
                </View>

                {animal.localizacao ? (
                    <View style={estilos.detalhe}>
                        <MaterialIcons
                            name="location-on"
                            size={16}
                            color={cores.marromClaro}
                        />

                        <Text
                            style={estilos.textoDetalhe}
                            numberOfLines={1}
                        >
                            {animal.localizacao}
                        </Text>
                    </View>
                ) : null}

                <View style={estilos.acoesCard}>

                    <TouchableOpacity
                        style={estilos.botaoEditar}
                        onPress={() => abrirEdicao(animal)}
                    >
                        <MaterialIcons
                            name="edit"
                            size={18}
                            color={cores.branco}
                        />

                        <Text style={estilos.textoBotaoAcao}>
                            Editar
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={estilos.botaoExcluir}
                        onPress={() => confirmarExclusao(animal)}
                    >
                        <MaterialIcons
                            name="delete-outline"
                            size={18}
                            color={cores.branco}
                        />

                        <Text style={estilos.textoBotaoAcao}>
                            Excluir
                        </Text>
                    </TouchableOpacity>

                </View>
            </View>
        </View>
    );
}

export default function GerenciarAnimais() {

    const { width } = useWindowDimensions();
    const celular = width < 700;

    const [animais, setAnimais] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [pesquisa, setPesquisa] = useState('');
    const [filtroEspecie, setFiltroEspecie] = useState('Todos');
    const [filtroStatus, setFiltroStatus] = useState('Todos');

    const [modalVisivel, setModalVisivel] = useState(false);
    const [animalEditando, setAnimalEditando] = useState(null);
    const [formulario, setFormulario] = useState({ ...formularioInicial });

    // EXIBIR MENSAGENS NAS DUAS PLATAFORMAS
    function mostrarMensagem(titulo, mensagem) {
        if (Platform.OS === 'web') {
            window.alert(`${titulo}\n\n${mensagem}`);
        } else {
            Alert.alert(titulo, mensagem);
        }
    }

    // RECUPERAR TOKEN
    async function obterToken() {
        const usuarioSalvo = await AsyncStorage.getItem('UsuarioLogado');

        if (!usuarioSalvo) {
            throw new Error('Faça login novamente para continuar.');
        }

        const dadosLogin = JSON.parse(usuarioSalvo);

        const token =
            dadosLogin.token ||
            dadosLogin.usuario?.token;

        if (!token) {
            throw new Error('Token de autenticação não encontrado.');
        }

        return token;
    }

    // LER RESPOSTA DA API
    async function lerResposta(resposta) {
        const textoResposta = await resposta.text();

        let dados = {};

        try {
            dados = textoResposta ? JSON.parse(textoResposta) : {};
        } catch {
            dados = { message: textoResposta };
        }

        return dados;
    }

    // CARREGAR ANIMAIS
    const carregarAnimais = useCallback(async () => {
        try {
            setCarregando(true);

            const token = await obterToken();

            const resposta = await fetch(
                `${enderecoServidor}/animais`,
                {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const dados = await lerResposta(resposta);

            if (!resposta.ok) {
                throw new Error(
                    dados.message ||
                    dados.error ||
                    'Não foi possível carregar os animais.'
                );
            }

            setAnimais(
                Array.isArray(dados)
                    ? dados
                    : Array.isArray(dados.animais)
                        ? dados.animais
                        : []
            );

        } catch (error) {
            console.log('Erro ao carregar animais:', error.message);

            mostrarMensagem(
                'Atenção',
                error.message || 'Erro ao carregar os animais.'
            );
        } finally {
            setCarregando(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            carregarAnimais();
        }, [carregarAnimais])
    );

    // ALTERAR CAMPO DO FORMULÁRIO
    function alterarCampo(campo, valor) {
        setFormulario(anterior => ({
            ...anterior,
            [campo]: valor
        }));
    }

    // ABRIR CADASTRO
    function abrirCadastro() {
        setAnimalEditando(null);
        setFormulario({ ...formularioInicial });
        setModalVisivel(true);
    }

    // ABRIR EDIÇÃO
    function abrirEdicao(animal) {
        setAnimalEditando(animal);

        setFormulario({
            nome: animal.nome || '',
            especie: animal.especie || '',
            raca: animal.raca || '',
            localizacao: animal.localizacao || '',
            idade: animal.idade?.toString() || '',
            porte: animal.porte || '',
            descricao: animal.descricao || '',
            status: animal.status || 'Disponível',
            imagem: animal.imagem || ''
        });

        setModalVisivel(true);
    }

    // FECHAR FORMULÁRIO
    function fecharModal() {
        if (salvando) return;

        setModalVisivel(false);
        setAnimalEditando(null);
        setFormulario({ ...formularioInicial });
    }

    // VALIDAR FORMULÁRIO
    function validarFormulario() {
        if (!formulario.nome.trim()) {
            mostrarMensagem(
                'Campo obrigatório',
                'Informe o nome do animal.'
            );
            return false;
        }

        if (!formulario.especie.trim()) {
            mostrarMensagem(
                'Campo obrigatório',
                'Informe a espécie do animal.'
            );
            return false;
        }

        if (!formulario.status.trim()) {
            mostrarMensagem(
                'Campo obrigatório',
                'Selecione o status do animal.'
            );
            return false;
        }

        return true;
    }

    // CADASTRAR OU EDITAR ANIMAL
    async function salvarAnimal() {
        if (!validarFormulario()) return;

        try {
            setSalvando(true);

            const token = await obterToken();

            const editando = animalEditando !== null;

            const endereco = editando
                ? `${enderecoServidor}/animais/${animalEditando.id_animal}`
                : `${enderecoServidor}/animais`;

            const resposta = await fetch(endereco, {
                method: editando ? 'PUT' : 'POST',

                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    nome: formulario.nome.trim(),
                    especie: formulario.especie.trim(),
                    raca: formulario.raca.trim(),
                    localizacao: formulario.localizacao.trim(),
                    idade: formulario.idade.trim(),
                    porte: formulario.porte.trim(),
                    descricao: formulario.descricao.trim(),
                    status: formulario.status.trim(),
                    imagem: formulario.imagem.trim()
                })
            });

            const dados = await lerResposta(resposta);

            if (!resposta.ok) {
                throw new Error(
                    dados.message ||
                    dados.error ||
                    'Não foi possível salvar o animal.'
                );
            }

            setModalVisivel(false);
            setAnimalEditando(null);
            setFormulario({ ...formularioInicial });

            await carregarAnimais();

            mostrarMensagem(
                'Sucesso!',
                editando
                    ? 'Animal atualizado com sucesso! 🐾'
                    : 'Animal cadastrado com sucesso! 🐾'
            );

        } catch (error) {
            console.log('Erro ao salvar animal:', error.message);

            mostrarMensagem(
                'Erro',
                error.message || 'Não foi possível salvar o animal.'
            );
        } finally {
            setSalvando(false);
        }
    }

    // CONFIRMAR EXCLUSÃO
    function confirmarExclusao(animal) {

        // NO NAVEGADOR (EXPO WEB)
        if (Platform.OS === 'web') {

            const confirmar = window.confirm(
                `Tem certeza que deseja excluir ${animal.nome}?\n\nEssa ação não poderá ser desfeita.`
            );

            if (confirmar) {
                excluirAnimal(animal.id_animal);
            }

            return;
        }

        // NO CELULAR (ANDROID / IOS)
        Alert.alert(
            'Excluir animal',
            `Tem certeza que deseja excluir ${animal.nome}?`,
            [
                {
                    text: 'Cancelar',
                    style: 'cancel'
                },
                {
                    text: 'Excluir',
                    style: 'destructive',
                    onPress: () => excluirAnimal(animal.id_animal)
                }
            ]
        );
    }

    // EXCLUIR ANIMAL DA API
    async function excluirAnimal(id) {
        try {
            const token = await obterToken();

            const resposta = await fetch(
                `${enderecoServidor}/animais/${id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const dados = await lerResposta(resposta);

            if (!resposta.ok) {
                throw new Error(
                    dados.message ||
                    dados.error ||
                    'Não foi possível excluir o animal.'
                );
            }

            // ATUALIZAR A LISTA DEPOIS DA EXCLUSÃO
            await carregarAnimais();

            mostrarMensagem(
                'Sucesso!',
                'Animal removido com sucesso! 🐾'
            );

        } catch (error) {
            console.log('Erro ao excluir animal:', error.message);

            mostrarMensagem(
                'Erro',
                error.message || 'Não foi possível excluir o animal.'
            );
        }
    }

    // FILTRAR ANIMAIS
    const animaisFiltrados = animais.filter(animal => {

        const nome = String(animal.nome || '').toLowerCase();
        const especie = String(animal.especie || '').toLowerCase();
        const status = String(animal.status || '').toLowerCase();

        const correspondePesquisa =
            nome.includes(pesquisa.toLowerCase().trim());

        let correspondeEspecie = true;

        if (filtroEspecie === 'Cachorros') {
            correspondeEspecie =
                especie.includes('cach') ||
                especie.includes('cão') ||
                especie.includes('cao') ||
                especie.includes('dog');
        }

        if (filtroEspecie === 'Gatos') {
            correspondeEspecie =
                especie.includes('gat') ||
                especie.includes('cat');
        }

        let correspondeStatus = true;

        if (filtroStatus === 'Disponíveis') {
            correspondeStatus = status.includes('dispon');
        }

        if (filtroStatus === 'Adotados') {
            correspondeStatus = status.includes('adot');
        }

        if (filtroStatus === 'Outros') {
            correspondeStatus =
                !status.includes('dispon') &&
                !status.includes('adot');
        }

        return (
            correspondePesquisa &&
            correspondeEspecie &&
            correspondeStatus
        );
    });

    return (
        <View style={estilos.container}>

            <StatusBar
                backgroundColor={cores.cabecalho}
                barStyle="dark-content"
            />

            <ScrollView
                contentContainerStyle={estilos.conteudo}
                keyboardShouldPersistTaps="always"
                showsVerticalScrollIndicator={false}
            >

                {/* CABEÇALHO */}
                <View style={estilos.cabecalho}>
                    <View style={{ flex: 1 }}>
                        <Text style={estilos.titulo}>
                            Gerenciar Animais
                        </Text>

                        <Text style={estilos.subtitulo}>
                            Cuide dos cadastros dos nossos amiguinhos!
                        </Text>
                    </View>

                    <MaterialIcons
                        name="pets"
                        size={42}
                        color={cores.marrom}
                    />
                </View>

                {/* RESUMO */}
                <View style={estilos.resumo}>
                    <View style={estilos.resumoItem}>
                        <MaterialIcons
                            name="pets"
                            size={25}
                            color={cores.marromClaro}
                        />

                        <Text style={estilos.numeroResumo}>
                            {animais.length}
                        </Text>

                        <Text style={estilos.labelResumo}>
                            Total de animais
                        </Text>
                    </View>

                    <View style={estilos.divisorResumo} />

                    <View style={estilos.resumoItem}>
                        <MaterialIcons
                            name="favorite"
                            size={25}
                            color={cores.verde}
                        />

                        <Text style={estilos.numeroResumo}>
                            {
                                animais.filter(a =>
                                    String(a.status || '')
                                        .toLowerCase()
                                        .includes('dispon')
                                ).length
                            }
                        </Text>

                        <Text style={estilos.labelResumo}>
                            Disponíveis
                        </Text>
                    </View>
                </View>

                {/* BOTÃO CADASTRAR */}
                <TouchableOpacity
                    style={estilos.botaoCadastrar}
                    onPress={abrirCadastro}
                >
                    <MaterialIcons
                        name="add-circle-outline"
                        size={23}
                        color={cores.branco}
                    />

                    <Text style={estilos.textoCadastrar}>
                        Cadastrar novo animal
                    </Text>
                </TouchableOpacity>

                {/* PESQUISA */}
                <View style={estilos.areaPesquisa}>
                    <MaterialIcons
                        name="search"
                        size={23}
                        color={cores.marromClaro}
                    />

                    <TextInput
                        style={estilos.inputPesquisa}
                        placeholder="Pesquisar animal pelo nome..."
                        placeholderTextColor="#A9998D"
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
                                color={cores.texto}
                            />
                        </TouchableOpacity>
                    )}
                </View>

                {/* FILTRO DE ESPÉCIE */}
                <Text style={estilos.tituloFiltro}>
                    Filtrar por espécie
                </Text>

                <View style={estilos.linhaFiltros}>
                    {['Todos', 'Cachorros', 'Gatos'].map(item => (
                        <BotaoFiltro
                            key={item}
                            titulo={item}
                            selecionado={filtroEspecie === item}
                            aoPressionar={() => setFiltroEspecie(item)}
                        />
                    ))}
                </View>

                {/* FILTRO DE STATUS */}
                <Text style={estilos.tituloFiltro}>
                    Filtrar por status
                </Text>

                <View style={estilos.linhaFiltros}>
                    {['Todos', 'Disponíveis', 'Adotados', 'Outros'].map(item => (
                        <BotaoFiltro
                            key={item}
                            titulo={item}
                            selecionado={filtroStatus === item}
                            aoPressionar={() => setFiltroStatus(item)}
                        />
                    ))}
                </View>

                {/* LISTAGEM */}
                <View style={estilos.tituloLista}>
                    <Text style={estilos.tituloSecao}>
                        Animais cadastrados
                    </Text>

                    <Text style={estilos.quantidadeLista}>
                        {animaisFiltrados.length} resultado(s)
                    </Text>
                </View>

                {carregando ? (
                    <View style={estilos.carregando}>
                        <ActivityIndicator
                            size="large"
                            color={cores.marrom}
                        />

                        <Text style={estilos.textoCarregando}>
                            Carregando animais...
                        </Text>
                    </View>
                ) : animaisFiltrados.length === 0 ? (
                    <View style={estilos.vazio}>
                        <MaterialIcons
                            name="pets"
                            size={55}
                            color={cores.marromClaro}
                        />

                        <Text style={estilos.tituloVazio}>
                            Nenhum animal encontrado
                        </Text>

                        <Text style={estilos.textoVazio}>
                            Tente alterar os filtros ou cadastre um novo animal.
                        </Text>
                    </View>
                ) : (
                    <View style={[
                        estilos.listaAnimais,
                        !celular && estilos.listaDesktop
                    ]}>
                        {animaisFiltrados.map(animal => (
                            <View
                                key={animal.id_animal}
                                style={!celular ? estilos.cardDesktop : null}
                            >
                                <CardAnimal
                                    animal={animal}
                                    abrirEdicao={abrirEdicao}
                                    confirmarExclusao={confirmarExclusao}
                                />
                            </View>
                        ))}
                    </View>
                )}

                {/* ATUALIZAR LISTA */}
                <TouchableOpacity
                    style={estilos.botaoAtualizar}
                    onPress={carregarAnimais}
                >
                    <MaterialIcons
                        name="refresh"
                        size={20}
                        color={cores.marrom}
                    />

                    <Text style={estilos.textoAtualizar}>
                        Atualizar listagem
                    </Text>
                </TouchableOpacity>

            </ScrollView>

            {/* MODAL DE CADASTRO E EDIÇÃO */}
            <Modal
                visible={modalVisivel}
                transparent
                animationType="slide"
                onRequestClose={fecharModal}
            >
                <KeyboardAvoidingView
                    style={estilos.fundoModal}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                >
                    <View style={estilos.modal}>

                        <View style={estilos.cabecalhoModal}>
                            <View style={{ flex: 1 }}>
                                <Text style={estilos.tituloModal}>
                                    {animalEditando
                                        ? 'Editar animal'
                                        : 'Cadastrar animal'}
                                </Text>

                                <Text style={estilos.subtituloModal}>
                                    Preencha as informações do animal.
                                </Text>
                            </View>

                            <TouchableOpacity
                                onPress={fecharModal}
                                disabled={salvando}
                            >
                                <MaterialIcons
                                    name="close"
                                    size={27}
                                    color={cores.marrom}
                                />
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            style={estilos.formularioScroll}
                            contentContainerStyle={estilos.formularioConteudo}
                            keyboardShouldPersistTaps="always"
                            keyboardDismissMode="none"
                            showsVerticalScrollIndicator={false}
                        >

                            <CampoFormulario
                                titulo="Nome do animal *"
                                campo="nome"
                                placeholder="Ex.: Luna"
                                formulario={formulario}
                                alterarCampo={alterarCampo}
                            />

                            <CampoFormulario
                                titulo="Espécie *"
                                campo="especie"
                                placeholder="Ex.: Cachorro ou Gato"
                                formulario={formulario}
                                alterarCampo={alterarCampo}
                            />

                            <CampoFormulario
                                titulo="Raça *"
                                campo="raca"
                                placeholder="Ex.: Poodle ou Sem raça definida"
                                formulario={formulario}
                                alterarCampo={alterarCampo}
                            />

                            <CampoFormulario
                                titulo="Localização *"
                                campo="localizacao"
                                placeholder="Ex.: São Paulo - SP"
                                formulario={formulario}
                                alterarCampo={alterarCampo}
                            />

                            <CampoFormulario
                                titulo="Idade *"
                                campo="idade"
                                placeholder="Ex.: 2 anos"
                                formulario={formulario}
                                alterarCampo={alterarCampo}
                            />

                            <CampoFormulario
                                titulo="Porte *"
                                campo="porte"
                                placeholder="Pequeno, Médio ou Grande"
                                formulario={formulario}
                                alterarCampo={alterarCampo}
                            />

                            <CampoFormulario
                                titulo="Descrição *"
                                campo="descricao"
                                placeholder="Conte um pouco sobre o animal..."
                                multiline
                                formulario={formulario}
                                alterarCampo={alterarCampo}
                            />

                            <CampoFormulario
                                titulo="URL da imagem"
                                campo="imagem"
                                placeholder="Cole o link da imagem do animal"
                                formulario={formulario}
                                alterarCampo={alterarCampo}
                            />

                            {/* STATUS */}
                            <Text style={estilos.labelCampo}>
                                Status *
                            </Text>

                            <View style={estilos.linhaFiltros}>
                                {[
                                    'Disponível',
                                    'Adotado',
                                    'Em processo'
                                ].map(item => (
                                    <BotaoFiltro
                                        key={item}
                                        titulo={item}
                                        selecionado={formulario.status === item}
                                        aoPressionar={() =>
                                            alterarCampo('status', item)
                                        }
                                    />
                                ))}
                            </View>

                            {/* PRÉVIA DA IMAGEM */}
                            {formulario.imagem.trim() !== '' && (
                                <View style={estilos.previaImagem}>
                                    <Text style={estilos.labelCampo}>
                                        Prévia da imagem
                                    </Text>

                                    <Image
                                        source={{ uri: formulario.imagem }}
                                        style={estilos.imagemPrevia}
                                        resizeMode="cover"
                                    />
                                </View>
                            )}

                            <TouchableOpacity
                                style={[
                                    estilos.botaoSalvar,
                                    salvando && { opacity: 0.7 }
                                ]}
                                onPress={salvarAnimal}
                                disabled={salvando}
                            >
                                {salvando ? (
                                    <ActivityIndicator color={cores.branco} />
                                ) : (
                                    <>
                                        <MaterialIcons
                                            name="save"
                                            size={21}
                                            color={cores.branco}
                                        />

                                        <Text style={estilos.textoSalvar}>
                                            {animalEditando
                                                ? 'Salvar alterações'
                                                : 'Cadastrar animal'}
                                        </Text>
                                    </>
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={estilos.botaoCancelar}
                                onPress={fecharModal}
                                disabled={salvando}
                            >
                                <Text style={estilos.textoCancelar}>
                                    Cancelar
                                </Text>
                            </TouchableOpacity>

                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

        </View>
    );
}

const estilos = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: cores.fundo
    },

    conteudo: {
        padding: 18,
        paddingBottom: 35
    },

    cabecalho: {
        backgroundColor: cores.cabecalho,
        borderRadius: 18,
        padding: 20,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 18
    },

    titulo: {
        fontSize: 24,
        fontWeight: 'bold',
        color: cores.marrom
    },

    subtitulo: {
        fontSize: 13,
        color: cores.texto,
        marginTop: 5
    },

    resumo: {
        backgroundColor: cores.branco,
        borderRadius: 15,
        padding: 17,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginBottom: 18
    },

    resumoItem: {
        alignItems: 'center',
        flex: 1
    },

    numeroResumo: {
        fontSize: 25,
        fontWeight: 'bold',
        color: cores.marrom,
        marginTop: 5
    },

    labelResumo: {
        fontSize: 12,
        color: cores.texto,
        marginTop: 3,
        textAlign: 'center'
    },

    divisorResumo: {
        width: 1,
        height: 55,
        backgroundColor: cores.borda
    },

    botaoCadastrar: {
        backgroundColor: cores.marrom,
        borderRadius: 12,
        padding: 15,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 9,
        marginBottom: 18
    },

    textoCadastrar: {
        color: cores.branco,
        fontWeight: 'bold',
        fontSize: 15
    },

    areaPesquisa: {
        backgroundColor: cores.branco,
        borderRadius: 12,
        paddingHorizontal: 13,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 18,
        borderWidth: 1,
        borderColor: cores.borda
    },

    inputPesquisa: {
        flex: 1,
        height: 48,
        paddingHorizontal: 10,
        color: cores.texto,
        fontSize: 14
    },

    tituloFiltro: {
        color: cores.marrom,
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 9
    },

    linhaFiltros: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 17
    },

    botaoFiltro: {
        backgroundColor: cores.branco,
        borderWidth: 1,
        borderColor: cores.borda,
        borderRadius: 20,
        paddingHorizontal: 13,
        paddingVertical: 9
    },

    botaoFiltroSelecionado: {
        backgroundColor: cores.marrom,
        borderColor: cores.marrom
    },

    textoFiltro: {
        fontSize: 12,
        color: cores.texto,
        fontWeight: '600'
    },

    textoFiltroSelecionado: {
        color: cores.branco
    },

    tituloLista: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
        marginBottom: 13
    },

    tituloSecao: {
        fontSize: 19,
        fontWeight: 'bold',
        color: cores.marrom
    },

    quantidadeLista: {
        fontSize: 12,
        color: cores.texto
    },

    listaAnimais: {
        gap: 15
    },

    listaDesktop: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start'
    },

    cardDesktop: {
        width: '100%',
        maxWidth: 440
    },

    cardAnimal: {
        backgroundColor: cores.branco,
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: cores.borda,
        marginBottom: 2
    },

    imagemAnimal: {
        width: '100%',
        height: 190,
        backgroundColor: cores.destaque
    },

    imagemVazia: {
        width: '100%',
        height: 150,
        backgroundColor: cores.destaque,
        justifyContent: 'center',
        alignItems: 'center'
    },

    textoSemImagem: {
        color: cores.texto,
        fontSize: 12,
        marginTop: 5
    },

    conteudoCard: {
        padding: 15
    },

    linhaTitulo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 8,
        marginBottom: 7
    },

    nomeAnimal: {
        fontSize: 19,
        fontWeight: 'bold',
        color: cores.marrom,
        flex: 1
    },

    statusAnimal: {
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 5
    },

    statusDisponivel: {
        backgroundColor: '#DDEBD7'
    },

    statusOutro: {
        backgroundColor: '#F0DFC5'
    },

    textoStatus: {
        fontSize: 10,
        fontWeight: 'bold',
        color: cores.texto
    },

    infoAnimal: {
        fontSize: 13,
        color: cores.texto,
        marginBottom: 12
    },

    detalhesAnimal: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 15,
        marginBottom: 8
    },

    detalhe: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginBottom: 5
    },

    textoDetalhe: {
        fontSize: 12,
        color: cores.texto,
        flexShrink: 1
    },

    acoesCard: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 13
    },

    botaoEditar: {
        flex: 1,
        backgroundColor: cores.marromClaro,
        padding: 11,
        borderRadius: 9,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6
    },

    botaoExcluir: {
        flex: 1,
        backgroundColor: cores.vermelho,
        padding: 11,
        borderRadius: 9,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6
    },

    textoBotaoAcao: {
        color: cores.branco,
        fontWeight: 'bold',
        fontSize: 13
    },

    carregando: {
        padding: 35,
        alignItems: 'center'
    },

    textoCarregando: {
        color: cores.texto,
        marginTop: 10
    },

    vazio: {
        backgroundColor: cores.branco,
        padding: 30,
        borderRadius: 15,
        alignItems: 'center'
    },

    tituloVazio: {
        fontSize: 16,
        fontWeight: 'bold',
        color: cores.marrom,
        marginTop: 12
    },

    textoVazio: {
        color: cores.texto,
        fontSize: 13,
        textAlign: 'center',
        marginTop: 7,
        lineHeight: 19
    },

    botaoAtualizar: {
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        padding: 14,
        marginTop: 15
    },

    textoAtualizar: {
        color: cores.marrom,
        fontWeight: 'bold',
        fontSize: 13
    },

    // MODAL

    fundoModal: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'center',
        padding: 15
    },

    modal: {
        backgroundColor: cores.fundo,
        borderRadius: 20,
        maxHeight: '92%',
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
        overflow: 'hidden'
    },

    cabecalhoModal: {
        backgroundColor: cores.cabecalho,
        padding: 18,
        flexDirection: 'row',
        alignItems: 'center'
    },

    tituloModal: {
        fontSize: 21,
        fontWeight: 'bold',
        color: cores.marrom
    },

    subtituloModal: {
        fontSize: 12,
        color: cores.texto,
        marginTop: 4
    },

    formularioScroll: {
        paddingHorizontal: 18
    },

    formularioConteudo: {
        paddingTop: 18,
        paddingBottom: 25
    },

    grupoCampo: {
        marginBottom: 15
    },

    labelCampo: {
        fontSize: 13,
        color: cores.marrom,
        fontWeight: 'bold',
        marginBottom: 7
    },

    input: {
        backgroundColor: cores.branco,
        borderWidth: 1,
        borderColor: cores.borda,
        borderRadius: 10,
        paddingHorizontal: 13,
        height: 47,
        color: cores.texto,
        fontSize: 14
    },

    inputMultiline: {
        height: 95,
        paddingTop: 12
    },

    previaImagem: {
        marginTop: 5,
        marginBottom: 18
    },

    imagemPrevia: {
        width: '100%',
        height: 170,
        borderRadius: 12,
        marginTop: 8,
        backgroundColor: cores.destaque
    },

    botaoSalvar: {
        backgroundColor: cores.marrom,
        borderRadius: 11,
        padding: 15,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        marginTop: 10
    },

    textoSalvar: {
        color: cores.branco,
        fontSize: 15,
        fontWeight: 'bold'
    },

    botaoCancelar: {
        alignItems: 'center',
        padding: 14,
        marginTop: 5
    },

    textoCancelar: {
        color: cores.texto,
        fontWeight: 'bold',
        fontSize: 14
    }

});