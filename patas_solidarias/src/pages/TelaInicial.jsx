
import {
    View, Text, Image, TouchableOpacity, ScrollView,
    StyleSheet, StatusBar, useWindowDimensions
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';

const cores = {
    fundo: '#F3E6D5',
    cabecalho: '#E8D4B4',
    marrom: '#5B3A29',
    texto: '#62463F',
    branco: '#FFF9F0'
};

export default function TelaInicial({ navigation }) {
    const { width, height } = useWindowDimensions();

    const celular = width < 600;
    const tablet = width >= 600 && width < 1000;

    const larguraConteudo = Math.min(width - 40, 1400);

    const alturaHero = celular
        ? undefined
        : Math.min(Math.max(height - 100, 480), 650);

    function irParaLogin() {
        navigation.navigate('Login');
    }

    function irParaInicio() {
        // Permanece na tela inicial
    }

    function irParaSobre() {
        navigation.navigate('Sobre');
    }

    function irParaContato() {
        navigation.navigate('Contato');
    }

    function irParaAnimais() {
        navigation.navigate('Animais');
    }

    return (
        <View style={estilos.container}>
            <StatusBar
                backgroundColor={cores.cabecalho}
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
                        { width: larguraConteudo }
                    ]}>

                        <TouchableOpacity onPress={irParaInicio}>
                            <Image
                                source={require('../../assets/logoPet.png')}
                                style={estilos.logo}
                                resizeMode="contain"
                            />
                        </TouchableOpacity>

                        <View style={[
                            estilos.menu,
                            celular && estilos.menuCelular
                        ]}>
                            <TouchableOpacity onPress={irParaInicio}>
                                <Text style={estilos.linkMenu}>
                                    Início
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity onPress={irParaSobre}>
                                <Text style={estilos.linkMenu}>
                                    Sobre
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity onPress={irParaContato}>
                                <Text style={estilos.linkMenu}>
                                    Contato
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={estilos.botaoLogin}
                            onPress={irParaLogin}
                        >
                            <Text style={estilos.textoBotaoLogin}>
                                Login
                            </Text>
                        </TouchableOpacity>

                    </View>
                </View>

                {/* CONTEÚDO PRINCIPAL */}
                <View style={[
                    estilos.conteudo,
                    {
                        width: larguraConteudo,
                        height: alturaHero,
                        minHeight: celular ? undefined : 480
                    },
                    celular && estilos.conteudoCelular,
                    tablet && estilos.conteudoTablet
                ]}>

                    {/* TEXTO */}
                    <View style={[
                        estilos.textos,
                        celular && estilos.textosCelular
                    ]}>

                        <Text style={[
                            estilos.titulo,
                            celular && estilos.tituloCelular,
                            tablet && estilos.tituloTablet
                        ]}>
                            Encontre um amigo
                            {'\n'}
                            para a vida toda
                        </Text>

                        <Text style={estilos.subtitulo}>
                            Adoção responsável salva vidas.
                            {'\n'}
                            Dê um lar cheio de amor para quem mais
                            precisa.
                        </Text>

                        <TouchableOpacity
                            style={estilos.botaoAdotar}
                            onPress={irParaAnimais}
                        >
                            <MaterialIcons
                                name="pets"
                                size={21}
                                color={cores.branco}
                            />

                            <Text style={estilos.textoBotaoAdotar}>
                                Conheça nossos animais
                            </Text>
                        </TouchableOpacity>

                    </View>

                    {/* IMAGEM DOS ANIMAIS */}
                    <View style={[
                        estilos.containerImagem,
                        celular && estilos.containerImagemCelular,
                        tablet && estilos.containerImagemTablet
                    ]}>

                        <Image
                            source={require('../../assets/animais.png')}
                            style={[
                                estilos.imagemAnimais,
                                celular && estilos.imagemAnimaisCelular,
                                tablet && estilos.imagemAnimaisTablet
                            ]}
                            resizeMode="contain"
                        />

                    </View>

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
        width: '100%',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#E2CFB5'
    },

    cabecalhoInterno: {
        minHeight: 90,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 10,
        gap: 15
    },

    logo: {
        width: 78,
        height: 78
    },

    menu: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 65
    },

    menuCelular: {
        flexBasis: '100%',
        flexGrow: 1,
        order: 3,
        gap: 35,
        paddingVertical: 10
    },

    linkMenu: {
        color: cores.texto,
        fontSize: 16,
        fontWeight: '600'
    },

    botaoLogin: {
        backgroundColor: cores.marrom,
        borderRadius: 14,
        paddingVertical: 11,
        paddingHorizontal: 27,
        minWidth: 100,
        alignItems: 'center'
    },

    textoBotaoLogin: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: 'bold'
    },

    // CONTEÚDO PRINCIPAL
    conteudo: {
        flexDirection: 'row',
        alignSelf: 'center',
        alignItems: 'stretch',
        justifyContent: 'space-between',
        paddingTop: 25,
        paddingBottom: 0,
        gap: 20
    },

    conteudoCelular: {
        height: undefined,
        flexDirection: 'column',
        paddingHorizontal: 10,
        paddingTop: 40,
        paddingBottom: 0,
        alignItems: 'stretch'
    },

    conteudoTablet: {
        paddingHorizontal: 10,
        gap: 10
    },

    // TEXTOS
    textos: {
        flex: 0.9,
        justifyContent: 'center',
        paddingVertical: 25,
        paddingRight: 15,
        zIndex: 1
    },

    textosCelular: {
        flex: 0,
        paddingRight: 0,
        paddingVertical: 10
    },

    titulo: {
        color: cores.texto,
        fontSize: 40,
        lineHeight: 53,
        fontWeight: 'bold',
        maxWidth: 480,
        marginBottom: 15
    },

    tituloCelular: {
        fontSize: 30,
        lineHeight: 40,
        maxWidth: '100%'
    },

    tituloTablet: {
        fontSize: 34,
        lineHeight: 44
    },

    subtitulo: {
        color: cores.texto,
        fontSize: 17,
        lineHeight: 26,
        maxWidth: 410
    },

    // BOTÃO
    botaoAdotar: {
        backgroundColor: cores.marrom,
        borderRadius: 13,
        paddingHorizontal: 20,
        paddingVertical: 15,
        marginTop: 25,
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9
    },

    textoBotaoAdotar: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 15
    },

    // IMAGEM
    containerImagem: {
        flex: 1.1,
        height: '100%',
        minHeight: 350,
        alignItems: 'center',
        justifyContent: 'flex-end',
        overflow: 'visible'
    },

    containerImagemTablet: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-end'
    },

    containerImagemCelular: {
        flex: 0,
        width: '100%',
        minHeight: 0,
        height: 280,
        marginTop: 10,
        alignItems: 'center',
        justifyContent: 'flex-end'
    },

    imagemAnimais: {
        width: '100%',
        height: '100%',
        maxWidth: 780,
        alignSelf: 'center'
    },

    imagemAnimaisTablet: {
        width: '100%',
        height: '100%',
        maxWidth: 450
    },

    imagemAnimaisCelular: {
        width: '100%',
        height: 280,
        maxWidth: 420
    }

});