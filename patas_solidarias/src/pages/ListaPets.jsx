
import React, { useState, useEffect } from 'react';

import {
    View,
    Text,
    TextInput,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    StatusBar,
    useWindowDimensions,
    ActivityIndicator
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import { enderecoServidor } from '../utils';

const cores = {
    fundo: '#F3E6D5',
    cabecalho: '#E8D4B4',
    marrom: '#5B3A29',
    marromClaro: '#A87345',
    texto: '#62463F',
    branco: '#FFF9F0',
    card: '#FFF5EA',
    borda: '#DDA47E'
};

// IMAGENS PADRÃO CASO ALGUM ANIMAL NÃO TENHA FOTO
const imagemPadrao = {
    cachorro: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=500',
    gato: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500'
};

// NORMALIZA A ESPÉCIE
function normalizarTipo(especie) {
    const valor = String(especie || '').trim().toLowerCase();

    if (
        valor.includes('cachorro') ||
        valor.includes('cão') ||
        valor.includes('cao') ||
        valor.includes('canino')
    ) {
        return 'Cachorro';
    }

    if (
        valor.includes('gato') ||
        valor.includes('gata') ||
        valor.includes('felino')
    ) {
        return 'Gato';
    }

    return especie || 'Não informado';
}

// CLASSIFICA A IDADE
function classificarIdade(idade) {
    const valor = String(idade || '').trim().toLowerCase();

    const numero = parseFloat(valor.replace(',', '.'));

    if (isNaN(numero)) {
        return 'Não informado';
    }

    if (valor.includes('mes')) {
        if (numero < 12) {
            return 'Filhote';
        }

        const anos = numero / 12;

        if (anos <= 2) return 'Jovem';
        if (anos <= 7) return 'Adulto';

        return 'Idoso';
    }

    if (numero < 1) return 'Filhote';
    if (numero <= 2) return 'Jovem';
    if (numero <= 7) return 'Adulto';

    return 'Idoso';
}

// NORMALIZA O PORTE
function normalizarPorte(porte) {
    const valor = String(porte || '').trim().toLowerCase();

    if (valor.includes('pequeno')) return 'Pequeno';

    if (
        valor.includes('médio') ||
        valor.includes('medio')
    ) {
        return 'Médio';
    }

    if (valor.includes('grande')) return 'Grande';

    return porte || 'Não informado';
}

// VERIFICA SE O ANIMAL JÁ FOI ADOTADO
function animalEstaAdotado(animal) {
    const status = String(
        animal.status_animal || animal.status || ''
    )
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLowerCase();

    return status === 'adotado';
}

export default function ListaPets({ navigation }) {
    const { width } = useWindowDimensions();

    const celular = width < 600;
    const tablet = width >= 600 && width < 1000;
    const computador = width >= 1000;

    const larguraConteudo = Math.min(width - 30, 1250);

    // ANIMAIS CARREGADOS DO BANCO DE DADOS
    const [animais, setAnimais] = useState([]);
    const [carregandoAnimais, setCarregandoAnimais] = useState(true);
    const [erroAnimais, setErroAnimais] = useState('');

    // FILTROS
    const [busca, setBusca] = useState('');
    const [tipos, setTipos] = useState([]);
    const [idades, setIdades] = useState([]);
    const [portes, setPortes] = useState([]);
    const [pagina, setPagina] = useState(1);

    const quantidadePorPagina = 6;

    const colunas = celular
        ? (width < 380 ? 1 : 2)
        : tablet ? 2 : 3;

    const espacamento = 15;

    const larguraFiltros = computador ? 205 : larguraConteudo;

    const larguraAreaAnimais = computador
        ? larguraConteudo - larguraFiltros - 20
        : larguraConteudo;

    const larguraCard =
        (larguraAreaAnimais - espacamento * (colunas - 1)) / colunas;

    // BUSCA OS ANIMAIS NA API
    useEffect(() => {
        let ativo = true;

        async function carregarAnimais() {
            try {
                setCarregandoAnimais(true);
                setErroAnimais('');

                const usuarioSalvo = await AsyncStorage.getItem('UsuarioLogado');

                if (!usuarioSalvo) {
                    throw new Error(
                        'Usuário não encontrado. Faça login novamente.'
                    );
                }

                const dadosLogin = JSON.parse(usuarioSalvo);
                const token = dadosLogin.token;

                if (!token) {
                    throw new Error(
                        'Token de autenticação não encontrado.'
                    );
                }

                const resposta = await fetch(`${enderecoServidor}/animais`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                });

                const resultado = await resposta.json();

                if (!resposta.ok) {
                    throw new Error(
                        resultado.error || 'Não foi possível carregar os animais.'
                    );
                }

                const listaAnimais = Array.isArray(resultado)
                    ? resultado
                    : resultado.animais || resultado.rows || [];

                // FORMATA OS ANIMAIS RECEBIDOS DO BANCO
                const animaisFormatados = listaAnimais.map(animal => {
                    const tipo = normalizarTipo(animal.especie);

                    return {
                        ...animal,

                        id: animal.id_animal,

                        nome: animal.nome,
                        tipo: tipo,

                        // MANTÉM O STATUS RECEBIDO DO BANCO
                        status_animal:
                            animal.status_animal ||
                            animal.status ||
                            'Disponível',

                        idade: String(
                            animal.idade || 'Não informado'
                        ),

                        categoriaIdade: classificarIdade(animal.idade),

                        porte: normalizarPorte(animal.porte),

                        // IMAGEM SALVA NO SUPABASE
                        imagem: animal.imagem ||
                            imagemPadrao[tipo.toLowerCase()] ||
                            imagemPadrao.cachorro
                    };
                });

                if (ativo) {
                    setAnimais(animaisFormatados);
                    setPagina(1);
                }

            } catch (error) {
                console.log(
                    'Erro ao carregar animais:',
                    error.message
                );

                if (ativo) {
                    setErroAnimais(error.message);
                    setAnimais([]);
                }

            } finally {
                if (ativo) {
                    setCarregandoAnimais(false);
                }
            }
        }

        carregarAnimais();

        return () => {
            ativo = false;
        };
    }, []);

    // VOLTAR PARA O INÍCIO
    function voltarInicio() {
        navigation.navigate('MenuDrawer', {
            screen: 'LandingPage'
        });
    }

    // ALTERNAR FILTROS
    function alternarFiltro(lista, setLista, valor) {
        setLista(
            lista.includes(valor)
                ? lista.filter(item => item !== valor)
                : [...lista, valor]
        );

        setPagina(1);
    }

    // LIMPAR FILTROS
    function limparFiltros() {
        setBusca('');
        setTipos([]);
        setIdades([]);
        setPortes([]);
        setPagina(1);
    }

    // APLICA OS FILTROS
    const animaisFiltrados = animais.filter(animal => {
        const nomeCorresponde = String(animal.nome || '')
            .toLowerCase()
            .includes(busca.trim().toLowerCase());

        const tipoCorresponde =
            tipos.length === 0 || tipos.includes(animal.tipo);

        const idadeCorresponde =
            idades.length === 0 ||
            idades.includes(animal.categoriaIdade);

        const porteCorresponde =
            portes.length === 0 || portes.includes(animal.porte);

        return nomeCorresponde &&
            tipoCorresponde &&
            idadeCorresponde &&
            porteCorresponde;
    });

    // CALCULA A QUANTIDADE DE PÁGINAS
    const totalPaginas = Math.max(
        1,
        Math.ceil(animaisFiltrados.length / quantidadePorPagina)
    );

    // SELECIONA OS ANIMAIS DA PÁGINA ATUAL
    const animaisPagina = animaisFiltrados.slice(
        (pagina - 1) * quantidadePorPagina,
        pagina * quantidadePorPagina
    );

    // CRIA OS FILTROS
    function criarFiltro(titulo, opcoes, selecionados, setSelecionados) {
        return (
            <View style={styles.grupoFiltro}>
                <Text style={styles.tituloFiltro}>
                    {titulo}
                </Text>

                {opcoes.map(opcao => (
                    <Pressable
                        key={opcao}
                        style={styles.opcaoFiltro}
                        onPress={() =>
                            alternarFiltro(
                                selecionados,
                                setSelecionados,
                                opcao
                            )
                        }
                    >
                        <View
                            style={[
                                styles.checkbox,
                                selecionados.includes(opcao) &&
                                styles.checkboxSelecionado
                            ]}
                        >
                            {selecionados.includes(opcao) && (
                                <Text style={styles.check}>✓</Text>
                            )}
                        </View>

                        <Text style={styles.textoFiltro}>
                            {opcao}
                        </Text>
                    </Pressable>
                ))}
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar
                backgroundColor={cores.cabecalho}
                barStyle="dark-content"
            />

            {/* CABEÇALHO */}
            <View style={styles.cabecalho}>
                <View
                    style={[
                        styles.cabecalhoInterno,
                        { width: larguraConteudo }
                    ]}
                >
                    <Pressable
                        style={styles.logo}
                        onPress={voltarInicio}
                    >
                        <MaterialIcons
                            name="pets"
                            size={27}
                            color={cores.marromClaro}
                        />

                        <Text style={styles.logoNome}>
                            PATAS SOLIDÁRIAS
                        </Text>
                    </Pressable>

                    <View style={styles.menu}>
                        <Pressable onPress={voltarInicio}>
                            <Text style={styles.menuTexto}>
                                Início
                            </Text>
                        </Pressable>

                        <Pressable onPress={voltarInicio}>
                            <Text style={styles.menuTexto}>
                                Sobre
                            </Text>
                        </Pressable>

                        <Pressable onPress={voltarInicio}>
                            <Text style={styles.menuTexto}>
                                Contato
                            </Text>
                        </Pressable>

                        <Pressable
                            style={styles.botaoSair}
                            onPress={() => navigation.navigate('Login')}
                        >
                            <MaterialIcons
                                name="logout"
                                size={18}
                                color={cores.marrom}
                            />

                            <Text style={styles.menuTexto}>
                                Sair
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </View>

            {/* BOTÃO VOLTAR */}
            <View
                style={[
                    styles.areaVoltar,
                    { width: larguraConteudo }
                ]}
            >
                <Pressable
                    style={styles.botaoVoltar}
                    onPress={voltarInicio}
                >
                    <MaterialIcons
                        name="arrow-back"
                        size={21}
                        color={cores.marrom}
                    />

                    <Text style={styles.textoVoltar}>
                        Voltar para o início
                    </Text>
                </Pressable>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.conteudoScroll}
            >
                <View
                    style={[
                        styles.conteudo,
                        {
                            width: larguraConteudo,
                            flexDirection: computador ? 'row' : 'column'
                        }
                    ]}
                >
                    {/* FILTROS */}
                    <View
                        style={[
                            styles.areaFiltros,
                            computador
                                ? styles.filtrosDesktop
                                : styles.filtrosResponsivos
                        ]}
                    >
                        <View style={styles.cabecalhoFiltros}>
                            <MaterialIcons
                                name="tune"
                                size={22}
                                color={cores.marrom}
                            />

                            <Text style={styles.tituloFiltros}>
                                Filtros
                            </Text>
                        </View>

                        <View
                            style={[
                                styles.listaFiltros,
                                !computador &&
                                styles.listaFiltrosResponsiva
                            ]}
                        >
                            {criarFiltro(
                                'Tipo',
                                ['Cachorro', 'Gato'],
                                tipos,
                                setTipos
                            )}

                            {criarFiltro(
                                'Idade',
                                ['Filhote', 'Jovem', 'Adulto', 'Idoso'],
                                idades,
                                setIdades
                            )}

                            {criarFiltro(
                                'Porte',
                                ['Pequeno', 'Médio', 'Grande'],
                                portes,
                                setPortes
                            )}
                        </View>

                        <Pressable
                            style={styles.botaoLimpar}
                            onPress={limparFiltros}
                        >
                            <MaterialIcons
                                name="refresh"
                                size={17}
                                color={cores.marrom}
                            />

                            <Text style={styles.textoBotaoLimpar}>
                                Limpar filtros
                            </Text>
                        </Pressable>
                    </View>

                    {/* LISTAGEM */}
                    <View style={styles.areaAnimais}>
                        <Text style={styles.tituloPagina}>
                            Encontre seu novo amigo!
                        </Text>

                        <Text style={styles.subtituloPagina}>
                            Conheça nossos animais e encontre um companheiro
                            para a vida toda.
                        </Text>

                        {/* CARREGAMENTO */}
                        {carregandoAnimais && (
                            <View style={styles.areaCarregamento}>
                                <ActivityIndicator
                                    size="small"
                                    color={cores.marromClaro}
                                />

                                <Text style={styles.textoCarregamento}>
                                    Carregando animais...
                                </Text>
                            </View>
                        )}

                        {/* ERRO DA API */}
                        {!carregandoAnimais && erroAnimais !== '' && (
                            <View style={styles.areaErro}>
                                <MaterialIcons
                                    name="error-outline"
                                    size={23}
                                    color="#A94442"
                                />

                                <Text style={styles.textoErro}>
                                    {erroAnimais}
                                </Text>
                            </View>
                        )}

                        {/* PESQUISA */}
                        <View style={styles.pesquisa}>
                            <MaterialIcons
                                name="search"
                                size={23}
                                color={cores.marromClaro}
                            />

                            <TextInput
                                style={styles.inputPesquisa}
                                placeholder="Buscar animal pelo nome..."
                                placeholderTextColor="#999"
                                value={busca}
                                onChangeText={texto => {
                                    setBusca(texto);
                                    setPagina(1);
                                }}
                            />

                            {busca.length > 0 && (
                                <Pressable
                                    onPress={() => {
                                        setBusca('');
                                        setPagina(1);
                                    }}
                                >
                                    <MaterialIcons
                                        name="close"
                                        size={21}
                                        color={cores.marromClaro}
                                    />
                                </Pressable>
                            )}
                        </View>

                        <Text style={styles.quantidadeResultados}>
                            {animaisFiltrados.length} animal(is) encontrado(s)
                        </Text>

                        {/* CARDS DOS ANIMAIS */}
                        <View style={styles.grade}>
                            {!carregandoAnimais &&
                                animaisPagina.map(animal => {
                                    const adotado = animalEstaAdotado(animal);

                                    return (
                                        <View
                                            key={animal.id_animal}
                                            style={[
                                                styles.card,
                                                { width: larguraCard }
                                            ]}
                                        >
                                            {/* IMAGEM E SELO */}
                                            <View style={styles.containerImagem}>
                                                <Image
                                                    source={{ uri: animal.imagem }}
                                                    style={styles.imagemAnimal}
                                                    resizeMode="cover"
                                                />

                                                {adotado && (
                                                    <View style={styles.seloAdotado}>
                                                        <MaterialIcons
                                                            name="favorite"
                                                            size={15}
                                                            color="#FFFFFF"
                                                        />

                                                        <Text style={styles.textoSeloAdotado}>
                                                            ADOTADO
                                                        </Text>
                                                    </View>
                                                )}
                                            </View>

                                            <View style={styles.infoCard}>
                                                <Text style={styles.nomeAnimal}>
                                                    {animal.nome}
                                                </Text>

                                                <Text style={styles.tipoAnimal}>
                                                    {animal.tipo}
                                                </Text>

                                                <Text style={styles.infoAnimal}>
                                                    {animal.idade} • Porte {animal.porte}
                                                </Text>

                                                {adotado && (
                                                    <Text style={styles.textoAnimalAdotado}>
                                                        Este amiguinho já encontrou
                                                        uma família! ❤️
                                                    </Text>
                                                )}

                                                <Pressable
                                                    style={styles.botaoAdotar}
                                                    onPress={() =>
                                                        navigation.navigate(
                                                            'Adocao',
                                                            { animal }
                                                        )
                                                    }
                                                >
                                                    <Text style={styles.textoAdotar}>
                                                        Conhecer
                                                    </Text>

                                                    <MaterialIcons
                                                        name="arrow-forward"
                                                        size={17}
                                                        color={cores.branco}
                                                    />
                                                </Pressable>
                                            </View>
                                        </View>
                                    );
                                })}
                        </View>

                        {/* SEM RESULTADOS */}
                        {!carregandoAnimais &&
                            animaisPagina.length === 0 && (
                                <View style={styles.semResultados}>
                                    <MaterialIcons
                                        name="pets"
                                        size={45}
                                        color={cores.marromClaro}
                                    />

                                    <Text style={styles.tituloSemResultados}>
                                        {erroAnimais
                                            ? 'Não foi possível carregar os animais'
                                            : 'Nenhum animal encontrado'}
                                    </Text>

                                    <Text style={styles.textoSemResultados}>
                                        {erroAnimais
                                            ? 'Verifique sua conexão e tente novamente.'
                                            : 'Tente alterar sua busca ou limpar os filtros.'}
                                    </Text>

                                    <Pressable
                                        style={styles.botaoLimparResultados}
                                        onPress={limparFiltros}
                                    >
                                        <Text style={styles.textoAdotar}>
                                            Limpar filtros
                                        </Text>
                                    </Pressable>
                                </View>
                            )}

                        {/* PAGINAÇÃO */}
                        {animaisFiltrados.length > 0 &&
                            !carregandoAnimais && (
                                <View style={styles.paginacao}>
                                    <Pressable
                                        style={[
                                            styles.botaoPagina,
                                            pagina === 1 &&
                                            styles.botaoDesabilitado
                                        ]}
                                        disabled={pagina === 1}
                                        onPress={() =>
                                            setPagina(Math.max(1, pagina - 1))
                                        }
                                    >
                                        <MaterialIcons
                                            name="chevron-left"
                                            size={25}
                                            color={cores.marrom}
                                        />
                                    </Pressable>

                                    <Text style={styles.numeroPagina}>
                                        Página {pagina} de {totalPaginas}
                                    </Text>

                                    <Pressable
                                        style={[
                                            styles.botaoPagina,
                                            pagina === totalPaginas &&
                                            styles.botaoDesabilitado
                                        ]}
                                        disabled={pagina === totalPaginas}
                                        onPress={() =>
                                            setPagina(
                                                Math.min(
                                                    totalPaginas,
                                                    pagina + 1
                                                )
                                            )
                                        }
                                    >
                                        <MaterialIcons
                                            name="chevron-right"
                                            size={25}
                                            color={cores.marrom}
                                        />
                                    </Pressable>
                                </View>
                            )}
                    </View>
                </View>

                {/* RODAPÉ */}
                <View style={styles.rodape}>
                    <MaterialIcons
                        name="pets"
                        size={27}
                        color={cores.branco}
                    />

                    <Text style={styles.textoRodape}>
                        Patas Solidárias • Amor que acolhe, laços que transformam.
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: cores.fundo
    },

    cabecalho: {
        backgroundColor: cores.cabecalho,
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 12
    },

    cabecalhoInterno: {
        minHeight: 65,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 12
    },

    logo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },

    logoNome: {
        fontSize: 15,
        fontWeight: 'bold',
        color: cores.marrom
    },

    menu: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 20,
        flexWrap: 'wrap'
    },

    menuTexto: {
        color: cores.texto,
        fontSize: 14,
        fontWeight: '600'
    },

    botaoSair: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5
    },

    areaVoltar: {
        alignSelf: 'center',
        paddingTop: 12,
        paddingBottom: 4
    },

    botaoVoltar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: cores.cabecalho,
        borderWidth: 1,
        borderColor: cores.borda,
        alignSelf: 'flex-start',
        elevation: 2
    },

    textoVoltar: {
        color: cores.marrom,
        fontSize: 14,
        fontWeight: 'bold'
    },

    conteudoScroll: {
        flexGrow: 1,
        alignItems: 'center'
    },

    conteudo: {
        alignSelf: 'center',
        paddingVertical: 25,
        gap: 20
    },

    areaFiltros: {
        backgroundColor: cores.branco,
        borderWidth: 1,
        borderColor: cores.borda,
        borderRadius: 15,
        padding: 15
    },

    filtrosDesktop: {
        width: 205,
        alignSelf: 'flex-start'
    },

    filtrosResponsivos: {
        width: '100%'
    },

    cabecalhoFiltros: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12
    },

    tituloFiltros: {
        fontSize: 21,
        fontWeight: 'bold',
        color: cores.marrom
    },

    listaFiltros: {
        width: '100%'
    },

    listaFiltrosResponsiva: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 10
    },

    grupoFiltro: {
        borderTopWidth: 1,
        borderTopColor: '#E8D2BF',
        paddingVertical: 12
    },

    tituloFiltro: {
        fontSize: 15,
        fontWeight: 'bold',
        color: cores.marrom,
        marginBottom: 8
    },

    opcaoFiltro: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 5,
        gap: 8
    },

    checkbox: {
        width: 18,
        height: 18,
        borderWidth: 1,
        borderColor: '#C99C7D',
        borderRadius: 4,
        alignItems: 'center',
        justifyContent: 'center'
    },

    checkboxSelecionado: {
        backgroundColor: cores.marromClaro
    },

    check: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold'
    },

    textoFiltro: {
        fontSize: 13,
        color: cores.texto
    },

    botaoLimpar: {
        borderWidth: 1,
        borderColor: cores.marromClaro,
        borderRadius: 20,
        padding: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        marginTop: 10
    },

    textoBotaoLimpar: {
        color: cores.marrom,
        fontSize: 12,
        fontWeight: '600'
    },

    areaAnimais: {
        flex: 1,
        minWidth: 0
    },

    tituloPagina: {
        color: cores.marrom,
        fontSize: 26,
        fontWeight: 'bold'
    },

    subtituloPagina: {
        color: cores.texto,
        fontSize: 14,
        lineHeight: 21,
        marginTop: 7,
        marginBottom: 18
    },

    areaCarregamento: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 15
    },

    textoCarregamento: {
        color: cores.texto,
        fontSize: 13
    },

    areaErro: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#FCE8E6',
        borderRadius: 10,
        padding: 12,
        marginBottom: 12
    },

    textoErro: {
        color: '#A94442',
        fontSize: 13,
        flex: 1
    },

    pesquisa: {
        minHeight: 48,
        borderWidth: 1,
        borderColor: cores.marromClaro,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        backgroundColor: cores.branco,
        gap: 8
    },

    inputPesquisa: {
        flex: 1,
        minWidth: 0,
        fontSize: 14,
        color: cores.texto,
        paddingVertical: 10
    },

    quantidadeResultados: {
        color: cores.marromClaro,
        fontSize: 13,
        marginTop: 15,
        marginBottom: 12
    },

    grade: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 15
    },

    card: {
        backgroundColor: cores.card,
        borderWidth: 1,
        borderColor: cores.borda,
        borderRadius: 14,
        overflow: 'hidden',
        marginBottom: 2
    },

    containerImagem: {
        width: '100%',
        height: 155,
        position: 'relative'
    },

    imagemAnimal: {
        width: '100%',
        height: 155,
        backgroundColor: cores.cabecalho
    },

    seloAdotado: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: '#8B4A3A',
        paddingVertical: 7,
        paddingHorizontal: 11,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        elevation: 3
    },

    textoSeloAdotado: {
        color: '#FFFFFF',
        fontSize: 11,
        fontWeight: 'bold'
    },

    infoCard: {
        padding: 12
    },

    nomeAnimal: {
        fontSize: 19,
        fontWeight: 'bold',
        color: cores.marrom
    },

    tipoAnimal: {
        fontSize: 12,
        color: cores.marromClaro,
        marginTop: 3
    },

    infoAnimal: {
        fontSize: 12,
        color: '#98786A',
        marginTop: 5
    },

    textoAnimalAdotado: {
        color: '#8B4A3A',
        fontSize: 12,
        fontWeight: '600',
        marginTop: 9,
        lineHeight: 17
    },

    botaoAdotar: {
        backgroundColor: cores.marrom,
        borderRadius: 9,
        paddingVertical: 10,
        paddingHorizontal: 12,
        marginTop: 13,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7
    },

    textoAdotar: {
        color: cores.branco,
        fontWeight: 'bold',
        fontSize: 13
    },

    semResultados: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: cores.branco,
        padding: 30,
        borderRadius: 15,
        marginTop: 15
    },

    tituloSemResultados: {
        color: cores.marrom,
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 12,
        textAlign: 'center'
    },

    textoSemResultados: {
        color: cores.texto,
        textAlign: 'center',
        marginTop: 8,
        lineHeight: 21
    },

    botaoLimparResultados: {
        backgroundColor: cores.marrom,
        paddingVertical: 11,
        paddingHorizontal: 20,
        borderRadius: 9,
        marginTop: 15
    },

    paginacao: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
        marginVertical: 25
    },

    botaoPagina: {
        width: 38,
        height: 38,
        borderWidth: 1,
        borderColor: cores.borda,
        backgroundColor: cores.branco,
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center'
    },

    botaoDesabilitado: {
        opacity: 0.4
    },

    numeroPagina: {
        color: cores.marrom,
        fontWeight: 'bold',
        fontSize: 13
    },

    rodape: {
        backgroundColor: cores.marrom,
        padding: 22,
        alignItems: 'center',
        gap: 8
    },

    textoRodape: {
        color: cores.branco,
        fontSize: 12,
        textAlign: 'center'
    }

});