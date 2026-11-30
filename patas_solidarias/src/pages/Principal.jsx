
import React, { useState, useEffect } from 'react';
import {
    View, Text, TouchableOpacity, StyleSheet,
    StatusBar, ScrollView, Image, Alert,
    useWindowDimensions
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';

const cores = {
    fundo: '#F5E5D2',
    marrom: '#4E2D2A',
    marromClaro: '#A87345',
    bege: '#E8D4B4',
    branco: '#FFF9F0',
    texto: '#76564C'
};

const animais = [
    {
        id: 1,
        nome: 'Pibble',
        idade: '8 meses',
        porte: 'Porte Pequeno',
        descricao: 'Carinhoso, amigável e adora brincar.',
        imagem: 'https://i.pinimg.com/736x/dd/f7/13/ddf71327189427a667318ad4c5f0c352.jpg'
    },
    {
        id: 2,
        nome: 'Amendoim',
        idade: '5 meses',
        porte: 'Porte Pequeno',
        descricao: 'Manhoso, dócil e amoroso.',
        imagem: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600'
    },
    {
        id: 3,
        nome: 'Marie',
        idade: '1 ano',
        porte: 'Porte Médio',
        descricao: 'Calma, obediente e protetora.',
        imagem: 'https://i.pinimg.com/736x/6f/b0/17/6fb01734de7f12d08bb0d0cac5cb1281.jpg'
    }
];

export default function Principal({ navigation }) {
    const [dadosLogin, setDadosLogin] = useState(null);
    const [favoritos, setFavoritos] = useState([]);

    const { width } = useWindowDimensions();

    // Define o tipo de tela
    const celular = width < 600;
    const tablet = width >= 600 && width < 1000;
    const computador = width >= 1000;

    // Limita a largura do conteúdo em telas grandes
    const larguraConteudo = Math.min(width - 32, 1200);

    // Define a quantidade de cards por linha
    const larguraCard = celular
        ? larguraConteudo
        : tablet
            ? (larguraConteudo - 20) / 2
            : (larguraConteudo - 40) / 3;

    useEffect(() => {
        async function buscarUsuario() {
            try {
                const usuarioLogado = await AsyncStorage.getItem('UsuarioLogado');

                if (usuarioLogado) {
                    setDadosLogin(JSON.parse(usuarioLogado));
                }
            } catch (erro) {
                console.log('Erro ao buscar usuário:', erro.message);
            }
        }

        buscarUsuario();
    }, []);

    const nomeUsuario =
        dadosLogin?.usuario?.nome ||
        dadosLogin?.nome ||
        'Visitante';

    async function botaoLogout() {
        try {
            await AsyncStorage.removeItem('UsuarioLogado');

            navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }]
            });
        } catch (erro) {
            console.log('Erro ao sair:', erro.message);
        }
    }

    function alternarFavorito(id) {
        setFavoritos(atual =>
            atual.includes(id)
                ? atual.filter(item => item !== id)
                : [...atual, id]
        );
    }

    // Abre a lista completa de animais
    function abrirAdocao() {
        navigation.navigate('ListaPets');
    }

    // Abre os detalhes do animal selecionado
    function verPerfil(animal) {
        navigation.navigate('Adocao', {
            animal: animal
        });
    }

    function mostrarFavoritos() {
        const quantidade = favoritos.length;

        Alert.alert(
            'Meus favoritos',
            quantidade > 0
                ? `Você favoritou ${quantidade} animal(is)!`
                : 'Você ainda não favoritou nenhum animal.'
        );
    }

    return (
        <View style={estilos.container}>
            <StatusBar
                backgroundColor={cores.bege}
                barStyle="dark-content"
            />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ flexGrow: 1 }}
            >

                {/* CABEÇALHO */}
                <View style={estilos.cabecalho}>
                    <View style={[
                        estilos.cabecalhoInterno,
                        { maxWidth: 1200, width: larguraConteudo }
                    ]}>
                        <View style={estilos.logo}>
                            <MaterialIcons
                                name="pets"
                                size={27}
                                color={cores.marromClaro}
                            />
                            <Text style={estilos.logoTexto}>
                                PATAS SOLIDÁRIAS
                            </Text>
                        </View>

                        <View style={estilos.menu}>
                            <TouchableOpacity
                                onPress={mostrarFavoritos}
                                style={estilos.botaoMenu}
                            >
                                <Text style={estilos.menuTexto}>
                                    Favoritos ({favoritos.length})
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={botaoLogout}
                                style={estilos.botaoSair}
                            >
                                <MaterialIcons
                                    name="logout"
                                    size={23}
                                    color={cores.marrom}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* BANNER PRINCIPAL */}
                <View style={estilos.banner}>
                    <View style={[
                        estilos.bannerInterno,
                        { maxWidth: 1200, width: larguraConteudo },
                        computador && estilos.bannerDesktop
                    ]}>
                        <View style={[
                            estilos.bannerTexto,
                            computador && estilos.bannerTextoDesktop
                        ]}>
                            <Text style={estilos.selo}>
                                ♡ AMOR QUE TRANSFORMA
                            </Text>

                            <Text style={[
                                estilos.tituloBanner,
                                celular && { fontSize: 25, lineHeight: 33 }
                            ]}>
                                Que bom te ver de novo,
                                <Text style={{ color: cores.marromClaro }}>
                                    {' '}{nomeUsuario}!
                                </Text>
                            </Text>

                            <Text style={estilos.descricaoBanner}>
                                Veja novidades, encontre seu novo melhor amigo
                                e transforme uma vida com amor.
                            </Text>

                            <TouchableOpacity
                                style={estilos.botaoPrincipal}
                                onPress={abrirAdocao}
                            >
                                <Text style={estilos.textoBotaoPrincipal}>
                                    Encontrar meu amigo
                                </Text>
                                <MaterialIcons
                                    name="arrow-forward"
                                    size={20}
                                    color="white"
                                />
                            </TouchableOpacity>
                        </View>

                        <View style={[
                            estilos.imagensBanner,
                            computador && estilos.imagensBannerDesktop
                        ]}>
                            <Image
                                source={{
                                    uri: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=600'
                                }}
                                style={[
                                    estilos.imagemBanner,
                                    celular && { height: 150 }
                                ]}
                            />

                            <Image
                                source={{
                                    uri: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=600'
                                }}
                                style={[
                                    estilos.imagemBanner,
                                    celular && { height: 150 }
                                ]}
                            />
                        </View>
                    </View>
                </View>

                {/* ANIMAIS EM DESTAQUE */}
                <View style={estilos.secaoAnimais}>
                    <View style={[
                        estilos.conteudoSecao,
                        { maxWidth: 1200, width: larguraConteudo }
                    ]}>
                        <Text style={[
                            estilos.tituloSecao,
                            celular && { fontSize: 21 }
                        ]}>
                            🐾 Animais em destaque
                        </Text>

                        <Text style={estilos.subtituloSecao}>
                            Conheça alguns amiguinhos que esperam por um lar.
                        </Text>

                        <View style={estilos.listaAnimais}>
                            {animais.map(animal => (
                                <View
                                    key={animal.id}
                                    style={[
                                        estilos.cardAnimal,
                                        { width: larguraCard }
                                    ]}
                                >
                                    <Image
                                        source={{ uri: animal.imagem }}
                                        style={[
                                            estilos.imagemAnimal,
                                            { height: celular ? 210 : 190 }
                                        ]}
                                    />

                                    <View style={estilos.infoAnimal}>
                                        <View style={estilos.linhaAnimal}>
                                            <Text style={estilos.nomeAnimal}>
                                                {animal.nome}
                                            </Text>

                                            <TouchableOpacity
                                                onPress={() => alternarFavorito(animal.id)}
                                            >
                                                <MaterialIcons
                                                    name={
                                                        favoritos.includes(animal.id)
                                                            ? 'star'
                                                            : 'star-border'
                                                    }
                                                    size={28}
                                                    color={cores.marromClaro}
                                                />
                                            </TouchableOpacity>
                                        </View>

                                        <Text style={estilos.detalhesAnimal}>
                                            {animal.idade} • {animal.porte}
                                        </Text>

                                        <Text style={estilos.descricaoAnimal}>
                                            {animal.descricao}
                                        </Text>

                                        <TouchableOpacity
                                            style={estilos.botaoPerfil}
                                            onPress={() => verPerfil(animal)}
                                        >
                                            <Text style={estilos.textoBotaoPerfil}>
                                                Ver perfil
                                            </Text>

                                            <MaterialIcons
                                                name="arrow-forward"
                                                size={17}
                                                color={cores.marromClaro}
                                            />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            ))}
                        </View>

                        <TouchableOpacity
                            style={estilos.botaoTodos}
                            onPress={abrirAdocao}
                        >
                            <Text style={estilos.textoBotaoTodos}>
                                Conhecer todos os animais
                            </Text>
                            <MaterialIcons
                                name="arrow-forward"
                                size={19}
                                color="white"
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* COMO FUNCIONA */}
                <View style={estilos.secaoComo}>
                    <View style={[
                        estilos.conteudoSecao,
                        { maxWidth: 1200, width: larguraConteudo }
                    ]}>
                        <Text style={estilos.tituloComo}>
                            Como funciona?
                        </Text>

                        <View style={[
                            estilos.listaEtapas,
                            celular && { flexDirection: 'column' }
                        ]}>
                            <View style={[
                                estilos.etapa,
                                { width: celular ? '100%' : tablet ? '48%' : '31%' }
                            ]}>
                                <MaterialIcons
                                    name="search"
                                    size={38}
                                    color={cores.marromClaro}
                                />
                                <Text style={estilos.tituloEtapa}>
                                    01 • Escolha
                                </Text>
                                <Text style={estilos.textoEtapa}>
                                    Navegue pelos animais e escolha seu novo melhor amigo.
                                </Text>
                            </View>

                            <View style={[
                                estilos.etapa,
                                { width: celular ? '100%' : tablet ? '48%' : '31%' }
                            ]}>
                                <MaterialIcons
                                    name="chat"
                                    size={38}
                                    color={cores.marromClaro}
                                />
                                <Text style={estilos.tituloEtapa}>
                                    02 • Entre em contato
                                </Text>
                                <Text style={estilos.textoEtapa}>
                                    Preencha o formulário para iniciar o processo de adoção.
                                </Text>
                            </View>

                            <View style={[
                                estilos.etapa,
                                { width: celular ? '100%' : tablet ? '48%' : '31%' }
                            ]}>
                                <MaterialIcons
                                    name="pets"
                                    size={38}
                                    color={cores.marromClaro}
                                />
                                <Text style={estilos.tituloEtapa}>
                                    03 • Adote
                                </Text>
                                <Text style={estilos.textoEtapa}>
                                    Após a aprovação, prepare-se para receber muito amor!
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* CHAMADA FINAL */}
                <View style={estilos.chamadaFinal}>
                    <MaterialIcons
                        name="favorite"
                        size={40}
                        color={cores.marromClaro}
                    />

                    <Text style={estilos.tituloFinal}>
                        Um lar muda tudo!
                    </Text>

                    <Text style={[
                        estilos.textoFinal,
                        { maxWidth: 550 }
                    ]}>
                        Seu próximo melhor amigo pode estar esperando por você.
                        Adote com responsabilidade e transforme uma vida.
                    </Text>

                    <TouchableOpacity
                        style={estilos.botaoFinal}
                        onPress={abrirAdocao}
                    >
                        <Text style={estilos.textoBotaoFinal}>
                            Quero fazer a diferença
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* RODAPÉ */}
                <View style={estilos.rodape}>
                    <MaterialIcons
                        name="pets"
                        size={30}
                        color={cores.branco}
                    />

                    <Text style={estilos.tituloRodape}>
                        Patas Solidárias
                    </Text>

                    <Text style={estilos.textoRodape}>
                        Amor que acolhe, laços que transformam.
                    </Text>

                    <Text style={estilos.textoRodape}>
                        © {new Date().getFullYear()} Patas Solidárias.
                    </Text>

                    <TouchableOpacity onPress={botaoLogout}>
                        <Text style={estilos.sairRodape}>
                            Sair da conta
                        </Text>
                    </TouchableOpacity>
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

    cabecalho: {
        backgroundColor: cores.bege,
        paddingHorizontal: 16,
        paddingVertical: 17,
        alignItems: 'center'
    },

    cabecalhoInterno: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },

    logo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7
    },

    logoTexto: {
        fontSize: 16,
        fontWeight: 'bold',
        color: cores.marrom
    },

    menu: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15
    },

    botaoMenu: {
        paddingVertical: 6,
        paddingHorizontal: 4
    },

    menuTexto: {
        color: cores.marrom,
        fontSize: 14,
        fontWeight: '600'
    },

    botaoSair: {
        padding: 5
    },

    banner: {
        backgroundColor: '#F0D9C0',
        paddingVertical: 30,
        paddingHorizontal: 16,
        alignItems: 'center'
    },

    bannerInterno: {
        gap: 25
    },

    bannerDesktop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },

    bannerTexto: {
        marginBottom: 5
    },

    bannerTextoDesktop: {
        flex: 1,
        marginBottom: 0,
        paddingRight: 25
    },

    selo: {
        color: cores.marromClaro,
        fontWeight: 'bold',
        fontSize: 13,
        marginBottom: 14
    },

    tituloBanner: {
        fontSize: 32,
        fontWeight: 'bold',
        color: cores.marrom,
        lineHeight: 42
    },

    descricaoBanner: {
        fontSize: 16,
        lineHeight: 24,
        color: cores.texto,
        marginTop: 13
    },

    botaoPrincipal: {
        backgroundColor: cores.marrom,
        borderRadius: 12,
        paddingVertical: 15,
        paddingHorizontal: 18,
        marginTop: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        alignSelf: 'flex-start'
    },

    textoBotaoPrincipal: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 15
    },

    imagensBanner: {
        flexDirection: 'row',
        gap: 10,
        width: '100%'
    },

    imagensBannerDesktop: {
        flex: 1,
        width: undefined
    },

    imagemBanner: {
        flex: 1,
        height: 210,
        borderRadius: 55
    },

    secaoAnimais: {
        backgroundColor: '#EDCFB4',
        paddingVertical: 30,
        paddingHorizontal: 16,
        alignItems: 'center'
    },

    conteudoSecao: {
        alignSelf: 'center'
    },

    tituloSecao: {
        color: cores.marrom,
        fontSize: 26,
        fontWeight: 'bold'
    },

    subtituloSecao: {
        color: cores.texto,
        marginTop: 8,
        marginBottom: 22,
        fontSize: 15
    },

    listaAnimais: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 20
    },

    cardAnimal: {
        backgroundColor: cores.branco,
        borderRadius: 15,
        overflow: 'hidden',
        marginBottom: 5,
        elevation: 3
    },

    imagemAnimal: {
        width: '100%',
        backgroundColor: cores.bege
    },

    infoAnimal: {
        padding: 16
    },

    linhaAnimal: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },

    nomeAnimal: {
        fontSize: 21,
        fontWeight: 'bold',
        color: cores.marrom,
        flexShrink: 1
    },

    detalhesAnimal: {
        color: cores.marromClaro,
        fontSize: 13,
        marginTop: 3
    },

    descricaoAnimal: {
        color: cores.texto,
        fontSize: 14,
        marginTop: 10,
        lineHeight: 20
    },

    botaoPerfil: {
        borderWidth: 1,
        borderColor: '#DFA579',
        backgroundColor: '#FFE4CD',
        borderRadius: 9,
        padding: 12,
        marginTop: 14,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8
    },

    textoBotaoPerfil: {
        color: cores.marromClaro,
        fontWeight: 'bold'
    },

    botaoTodos: {
        backgroundColor: cores.marrom,
        borderRadius: 12,
        padding: 15,
        marginTop: 25,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8
    },

    textoBotaoTodos: {
        color: 'white',
        fontWeight: 'bold'
    },

    secaoComo: {
        backgroundColor: cores.branco,
        paddingVertical: 35,
        paddingHorizontal: 16,
        alignItems: 'center'
    },

    tituloComo: {
        color: cores.marromClaro,
        fontSize: 27,
        fontWeight: 'bold',
        marginBottom: 25,
        textAlign: 'center'
    },

    listaEtapas: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 15
    },

    etapa: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        marginBottom: 5,
        backgroundColor: '#FFE3CC',
        borderRadius: 15,
        minHeight: 190
    },

    tituloEtapa: {
        color: cores.marrom,
        fontWeight: 'bold',
        fontSize: 17,
        marginTop: 10,
        textAlign: 'center'
    },

    textoEtapa: {
        color: cores.texto,
        textAlign: 'center',
        lineHeight: 21,
        marginTop: 8
    },

    chamadaFinal: {
        backgroundColor: '#E7C8AD',
        paddingVertical: 40,
        paddingHorizontal: 20,
        alignItems: 'center'
    },

    tituloFinal: {
        fontSize: 25,
        fontWeight: 'bold',
        color: cores.marrom,
        marginTop: 10,
        textAlign: 'center'
    },

    textoFinal: {
        color: cores.texto,
        textAlign: 'center',
        lineHeight: 22,
        marginTop: 10
    },

    botaoFinal: {
        backgroundColor: cores.marromClaro,
        paddingVertical: 15,
        paddingHorizontal: 22,
        borderRadius: 12,
        marginTop: 20
    },

    textoBotaoFinal: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center'
    },

    rodape: {
        backgroundColor: cores.marrom,
        paddingVertical: 35,
        paddingHorizontal: 20,
        alignItems: 'center'
    },

    tituloRodape: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 21,
        marginTop: 8
    },

    textoRodape: {
        color: '#EAD8CA',
        textAlign: 'center',
        marginTop: 10
    },

    sairRodape: {
        color: '#F0C8A6',
        fontWeight: 'bold',
        marginTop: 18
    }
});