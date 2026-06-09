import { StyleSheet } from 'react-native';

const corFundo = '#E9DDCF';
const corCard = '#F5EFE9';
const corPrincipal = '#A87345';
const corTexto = '#5A3D2E';
const corPlaceholder = '#B7B0A9';
const corBorda = '#B47B4C';

export const coresLogin = {
    icone: corPrincipal,
    placeholder: corPlaceholder
};

export const EstilosLogin = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: corFundo
    },

    gradiente: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 25
    },

    containerTeclado: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    cabecalho: {
        alignItems: 'center',
        marginBottom: 30
    },

    iconeLogo: {
        width: 70,
        height: 70,
        marginBottom: 10
    },

    nomeApp: {
        fontSize: 36,
        fontWeight: 'bold',
        color: corTexto,
        textAlign: 'center'
    },

    subtituloApp: {
        fontSize: 16,
        color: corTexto,
        textAlign: 'center',
        marginTop: 5
    },

    conteudoPrincipal: {
        width: '100%',
        maxWidth: 420,
        alignItems: 'center'
    },

    formularioLogin: {
        width: '100%',
        backgroundColor: corCard,
        borderRadius: 30,
        paddingHorizontal: 25,
        paddingVertical: 35,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 10,
        shadowOffset: {
            width: 0,
            height: 4
        },
        elevation: 5
    },

    t: {
        fontSize: 34,
        fontWeight: 'bold',
        color: corTexto,
        textAlign: 'center',
        marginBottom: 10
    },

    titulo: {
        fontSize: 34,
        fontWeight: 'bold',
        color: corTexto,
        textAlign: 'center',
        marginBottom: 10
    },

    grupoInput: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: corBorda,
        borderRadius: 15,
        backgroundColor: '#FFF',
        marginBottom: 18,
        paddingHorizontal: 10,
        minHeight: 55
    },

    iconeInput: {
        color: corPrincipal,
        marginRight: 8
    },

    input: {
        flex: 1,
        fontSize: 16,
        color: corTexto,
        paddingVertical: 12
    },

    alternarVisibilidade: {
        padding: 5
    },

    entreOpcoes: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
        marginBottom: 15
    },

    containerCheckbox: {
        flexDirection: 'row',
        alignItems: 'center'
    },

    rotuloCheckbox: {
        marginLeft: 8,
        color: corTexto,
        fontSize: 15
    },

    esqueceuSenha: {
        color: corTexto,
        fontWeight: '600',
        fontSize: 15
    },

    botaoEntrar: {
        backgroundColor: corPrincipal,
        borderRadius: 12,
        height: 55,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 15
    },

    textoBotaoEntrar: {
        color: '#FFF',
        fontSize: 24,
        fontWeight: 'bold'
    },

    mensagemFeedback: {
        textAlign: 'center',
        marginTop: 15,
        color: '#D32F2F',
        fontSize: 14
    }
});

export default EstilosLogin;