
import React, { useState, useRef, useEffect } from 'react';

import {
    View,
    Text,
    Image,
    ScrollView,
    Pressable,
    TextInput,
    StyleSheet,
    StatusBar,
    useWindowDimensions,
    Linking,
    Alert
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';

const cores = {
    fundo: '#F5E5D2',
    cabecalho: '#F0DFC5',
    marrom: '#4E2D2A',
    marromClaro: '#A87345',
    texto: '#563A35',
    textoClaro: '#76564C',
    branco: '#FFF8EF',
    borda: '#E1C9AA',
    destaque: '#FFE4CD'
};

const animais = [
    {
        id: 1,
        nome: 'Pibble',
        idade: '8 meses',
        porte: 'Pequeno',
        tipo: 'Cachorro',
        descricao: 'Carinhoso, amigável e adora brincar.',
        imagem: 'https://i.pinimg.com/736x/dd/f7/13/ddf71327189427a667318ad4c5f0c352.jpg'
    },
    {
        id: 2,
        nome: 'Amendoim',
        idade: '5 meses',
        porte: 'Pequeno',
        tipo: 'Cachorro',
        descricao: 'Manhoso, dócil e amoroso.',
        imagem: 'https://i.pinimg.com/736x/b2/53/3a/b2533a3f5895a5eb3e20c3cc60bff9b4.jpg'
    },
    {
        id: 3,
        nome: 'Marie',
        idade: '1 ano',
        porte: 'Médio',
        tipo: 'Gato',
        descricao: 'Calma, obediente e protetora.',
        imagem: 'https://i.pinimg.com/736x/ff/22/5f/ff225f357e85651190aa8070af643534.jpg'
    }
];

const etapas = [
    {
        numero: '01',
        titulo: 'Escolha',
        descricao: 'Navegue pelos nossos animais e escolha seu novo melhor amigo.',
        icone: 'search'
    },
    {
        numero: '02',
        titulo: 'Entre em contato',
        descricao: 'Preencha o formulário e nossa equipe entrará em contato com você.',
        icone: 'chat'
    },
    {
        numero: '03',
        titulo: 'Adote',
        descricao: 'Após a entrevista e aprovação, é só levar amor para casa!',
        icone: 'pets'
    }
];

export default function LandingPage({ navigation }) {
    const { width } = useWindowDimensions();

    const celular = width < 600;
    const tablet = width >= 600 && width < 1000;
    const larguraConteudo = Math.min(width - 36, 1200);

    const [favoritos, setFavoritos] = useState([]);
    const [menuAberto, setMenuAberto] = useState(false);

    // NOME DO USUÁRIO LOGADO
    const [nomeUsuario, setNomeUsuario] = useState('');

    const [formContato, setFormContato] = useState({
        nome: '',
        email: '',
        assunto: '',
        mensagem: ''
    });

    const scrollRef = useRef(null);

    const posicoesSecoes = useRef({
        inicio: 0,
        animais: 0,
        sobre: 0,
        contato: 0
    });

    // CARREGAR NOME DO USUÁRIO
    useEffect(() => {
        async function carregarUsuario() {
            try {
                const usuarioSalvo = await AsyncStorage.getItem('UsuarioLogado');

                if (usuarioSalvo) {
                    const dadosLogin = JSON.parse(usuarioSalvo);

                    setNomeUsuario(
                        dadosLogin?.usuario?.nome ||
                        dadosLogin?.nome ||
                        'Visitante'
                    );
                } else {
                    setNomeUsuario('Visitante');
                }
            } catch (erro) {
                console.log('Erro ao carregar usuário:', erro);
                setNomeUsuario('Visitante');
            }
        }

        carregarUsuario();
    }, []);

    // NAVEGAÇÃO ENTRE AS SEÇÕES
    function navegarPara(id) {
        setMenuAberto(false);

        const posicao = posicoesSecoes.current[id];

        if (posicao !== undefined && scrollRef.current) {
            scrollRef.current.scrollTo({
                y: Math.max(0, posicao - 10),
                animated: true
            });
        }
    }

    // ABRIR LISTA DE ANIMAIS
    function abrirListaPets() {
        setMenuAberto(false);
        navigation.navigate('ListaPets');
    }

    // FAVORITAR ANIMAIS
    function alternarFavorito(id) {
        setFavoritos(atuais =>
            atuais.includes(id)
                ? atuais.filter(item => item !== id)
                : [...atuais, id]
        );
    }

    // SAIR DA CONTA
    function sair() {
        navigation.navigate('Login');
    }

    // ABRIR E-MAIL
    function abrirContato() {
        Linking.openURL('mailto:apoio.pet@gmail.com');
    }

    // ABRIR PERFIL DO ANIMAL
    function verPerfil(animal) {
        navigation.navigate('Adocao', { animal });
    }

    // ATUALIZAR FORMULÁRIO
    function alterarContato(campo, valor) {
        setFormContato(anterior => ({
            ...anterior,
            [campo]: valor
        }));
    }

    // ENVIAR MENSAGEM PELO APLICATIVO DE E-MAIL
    async function enviarMensagem() {
        if (
            !formContato.nome.trim() ||
            !formContato.email.trim() ||
            !formContato.assunto.trim() ||
            !formContato.mensagem.trim()
        ) {
            Alert.alert(
                'Campos obrigatórios',
                'Preencha todos os campos antes de enviar sua mensagem.'
            );
            return;
        }

        const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            formContato.email
        );

        if (!emailValido) {
            Alert.alert(
                'E-mail inválido',
                'Digite um endereço de e-mail válido.'
            );
            return;
        }

        const assunto = encodeURIComponent(formContato.assunto);

        const corpo = encodeURIComponent(
            `Nome: ${formContato.nome}\n` +
            `E-mail: ${formContato.email}\n\n` +
            `Mensagem:\n${formContato.mensagem}`
        );

        const link = `mailto:apoio.pet@gmail.com?subject=${assunto}&body=${corpo}`;

        try {
            await Linking.openURL(link);
        } catch (erro) {
            Alert.alert(
                'Não foi possível abrir o e-mail',
                'Entre em contato pelo endereço apoio.pet@gmail.com.'
            );
        }
    }

    return (
        <View style={styles.container}>
            <StatusBar
                backgroundColor={cores.cabecalho}
                barStyle="dark-content"
            />

            {/* CABEÇALHO */}
            <View style={styles.cabecalho}>
                <View style={[
                    styles.cabecalhoInterno,
                    { width: larguraConteudo }
                ]}>
                    <Pressable
                        style={styles.logo}
                        onPress={() => navegarPara('inicio')}
                    >
                        <View style={styles.logoCirculo}>
                            <MaterialIcons
                                name="pets"
                                size={25}
                                color={cores.marromClaro}
                            />

                            <Text style={styles.logoTextoPequeno}>
                                PATAS SOLIDÁRIAS
                            </Text>
                        </View>
                    </Pressable>

                    {!celular && (
                        <View style={styles.menuDesktop}>
                            <Pressable onPress={() => navegarPara('inicio')}>
                                <Text style={styles.menuTexto}>Início</Text>
                            </Pressable>

                            <Pressable onPress={() => navegarPara('animais')}>
                                <Text style={styles.menuTexto}>Animais</Text>
                            </Pressable>

                            <Pressable onPress={() => navegarPara('sobre')}>
                                <Text style={styles.menuTexto}>Sobre</Text>
                            </Pressable>

                            <Pressable onPress={() => navegarPara('contato')}>
                                <Text style={styles.menuTexto}>Contato</Text>
                            </Pressable>

                            <Pressable
                                onPress={() => navigation.navigate('ListaPets')}
                            >
                                <Text style={styles.menuTexto}>
                                    Meus favoritos ({favoritos.length})
                                </Text>
                            </Pressable>
                        </View>
                    )}

                    <View style={styles.acoesCabecalho}>
                        {!celular && (
                            <>
                                <Pressable
                                    style={styles.botaoCabecalho}
                                    onPress={abrirListaPets}
                                >
                                    <Text style={styles.textoBotaoCabecalho}>
                                        Quero Adotar
                                    </Text>
                                </Pressable>

                                <Pressable
                                    style={styles.botaoSair}
                                    onPress={sair}
                                >
                                    <MaterialIcons
                                        name="logout"
                                        size={16}
                                        color={cores.marrom}
                                    />

                                    <Text style={styles.menuTexto}>Sair</Text>
                                </Pressable>
                            </>
                        )}

                        {celular && (
                            <Pressable
                                style={styles.botaoMenu}
                                onPress={() => setMenuAberto(!menuAberto)}
                            >
                                <MaterialIcons
                                    name={menuAberto ? 'close' : 'menu'}
                                    size={27}
                                    color={cores.marrom}
                                />
                            </Pressable>
                        )}
                    </View>
                </View>

                {/* MENU MOBILE */}
                {menuAberto && (
                    <View style={styles.menuMobile}>
                        <Pressable onPress={() => navegarPara('inicio')}>
                            <Text style={styles.menuMobileTexto}>Início</Text>
                        </Pressable>

                        <Pressable onPress={() => navegarPara('animais')}>
                            <Text style={styles.menuMobileTexto}>Animais</Text>
                        </Pressable>

                        <Pressable onPress={() => navegarPara('sobre')}>
                            <Text style={styles.menuMobileTexto}>Sobre</Text>
                        </Pressable>

                        <Pressable onPress={() => navegarPara('contato')}>
                            <Text style={styles.menuMobileTexto}>Contato</Text>
                        </Pressable>

                        <Pressable onPress={abrirListaPets}>
                            <Text style={styles.menuMobileTexto}>
                                Quero Adotar
                            </Text>
                        </Pressable>

                        <Pressable onPress={sair}>
                            <Text style={styles.menuMobileTexto}>
                                Sair da conta
                            </Text>
                        </Pressable>
                    </View>
                )}
            </View>

            <ScrollView
                ref={scrollRef}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scroll}
                keyboardShouldPersistTaps="handled"
            >

                {/* BANNER PRINCIPAL */}
                <View
                    style={styles.banner}
                    onLayout={(event) => {
                        posicoesSecoes.current.inicio =
                            event.nativeEvent.layout.y;
                    }}
                >
                    <View style={[
                        styles.bannerInterno,
                        {
                            width: larguraConteudo,
                            flexDirection: celular ? 'column' : 'row'
                        }
                    ]}>
                        <View style={[
                            styles.bannerTexto,
                            { width: celular ? '100%' : '45%' }
                        ]}>
                            <View style={styles.selo}>
                                <MaterialIcons
                                    name="favorite"
                                    size={15}
                                    color={cores.marromClaro}
                                />

                                <Text style={styles.seloTexto}>
                                    AMOR QUE TRANSFORMA
                                </Text>
                            </View>

                            {/* SAUDAÇÃO PERSONALIZADA */}
                            <Text style={[
                                styles.tituloBanner,
                                { fontSize: celular ? 30 : 40 }
                            ]}>
                                Que bom te ver de novo,{' '}
                                <Text style={{ fontWeight: '900' }}>
                                    {nomeUsuario || 'Visitante'}!
                                </Text>
                            </Text>

                            <Text style={styles.descricaoBanner}>
                                Veja novidades, continue sua busca e transforme
                                mais vidas com amor.
                            </Text>

                            <Pressable
                                style={styles.botaoPrincipal}
                                onPress={abrirListaPets}
                            >
                                <Text style={styles.textoBotaoPrincipal}>
                                    Encontrar meu amigo
                                </Text>

                                <MaterialIcons
                                    name="arrow-forward"
                                    size={19}
                                    color={cores.branco}
                                />
                            </Pressable>
                        </View>

                        <View style={[
                            styles.bannerImagens,
                            { width: celular ? '100%' : '55%' }
                        ]}>
                            <View style={styles.imagemBannerCachorro}>
                                <Image
                                    source={{
                                        uri: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=800'
                                    }}
                                    style={styles.imagemBanner}
                                    resizeMode="cover"
                                />
                            </View>

                            <View style={styles.imagemBannerGato}>
                                <Image
                                    source={{
                                        uri: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=800'
                                    }}
                                    style={styles.imagemBanner}
                                    resizeMode="cover"
                                />
                            </View>
                        </View>
                    </View>
                </View>

                {/* SOBRE O PATAS SOLIDÁRIAS */}
                <View
                    style={styles.secaoSobre}
                    onLayout={(event) => {
                        posicoesSecoes.current.sobre =
                            event.nativeEvent.layout.y;
                    }}
                >
                    <View style={{ width: larguraConteudo }}>
                        <View style={styles.cabecalhoSobre}>
                            <MaterialIcons
                                name="favorite"
                                size={25}
                                color={cores.marromClaro}
                            />

                            <Text style={styles.tituloSobre}>
                                Sobre nós
                            </Text>
                        </View>

                        <Text style={styles.subtituloSobre}>
                            Conheça o Patas Solidárias
                        </Text>

                        <View style={[
                            styles.conteudoSobre,
                            {
                                flexDirection: celular ? 'column' : 'row'
                            }
                        ]}>
                            <View style={styles.textoSobreContainer}>
                                <Text style={styles.textoSobre}>
                                    O Patas Solidárias nasceu com um propósito
                                    muito especial: ajudar animais em situação
                                    de abandono a encontrarem cuidado, proteção
                                    e um lar cheio de amor.
                                </Text>

                                <Text style={styles.textoSobre}>
                                    Acreditamos que todos os animais merecem
                                    respeito, carinho e a oportunidade de viver
                                    com dignidade. Por isso, buscamos aproximar
                                    animais que precisam de ajuda de pessoas
                                    dispostas a transformar suas vidas.
                                </Text>

                                <Text style={styles.textoSobre}>
                                    Mais do que incentivar adoções, queremos
                                    fortalecer a conscientização sobre a
                                    responsabilidade de cuidar de um animal
                                    durante toda a sua vida.
                                </Text>
                            </View>

                            <View style={styles.imagemSobreContainer}>
                                <Image
                                    source={{
                                        uri: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=900'
                                    }}
                                    style={styles.imagemSobre}
                                    resizeMode="cover"
                                />
                            </View>
                        </View>

                        {/* MISSÃO, VISÃO E VALORES */}
                        <View style={[
                            styles.gradeValores,
                            {
                                flexDirection: celular ? 'column' : 'row'
                            }
                        ]}>
                            <View style={styles.cardValor}>
                                <MaterialIcons
                                    name="favorite"
                                    size={34}
                                    color={cores.marromClaro}
                                />

                                <Text style={styles.tituloValor}>
                                    Nossa missão
                                </Text>

                                <Text style={styles.textoValor}>
                                    Incentivar o resgate, o acolhimento e a
                                    adoção responsável de animais.
                                </Text>
                            </View>

                            <View style={styles.cardValor}>
                                <MaterialIcons
                                    name="visibility"
                                    size={34}
                                    color={cores.marromClaro}
                                />

                                <Text style={styles.tituloValor}>
                                    Nossa visão
                                </Text>

                                <Text style={styles.textoValor}>
                                    Construir uma comunidade mais consciente,
                                    solidária e comprometida com a causa animal.
                                </Text>
                            </View>

                            <View style={styles.cardValor}>
                                <MaterialIcons
                                    name="volunteer-activism"
                                    size={34}
                                    color={cores.marromClaro}
                                />

                                <Text style={styles.tituloValor}>
                                    Nossos valores
                                </Text>

                                <Text style={styles.textoValor}>
                                    Amor, empatia, respeito, responsabilidade
                                    e proteção aos animais.
                                </Text>
                            </View>
                        </View>

                        <View style={styles.fraseSobre}>
                            <MaterialIcons
                                name="pets"
                                size={28}
                                color={cores.marromClaro}
                            />

                            <Text style={styles.textoFraseSobre}>
                                "Adotar é abrir espaço no coração para uma nova história."
                            </Text>
                        </View>
                    </View>
                </View>

                {/* ANIMAIS EM DESTAQUE */}
                <View
                    style={styles.secaoAnimais}
                    onLayout={(event) => {
                        posicoesSecoes.current.animais =
                            event.nativeEvent.layout.y;
                    }}
                >
                    <View style={[
                        styles.secaoInterna,
                        { width: larguraConteudo }
                    ]}>
                        <View style={styles.tituloSecao}>
                            <MaterialIcons
                                name="pets"
                                size={25}
                                color={cores.branco}
                            />

                            <Text style={styles.tituloSecaoTexto}>
                                Animais em destaque
                            </Text>

                            <MaterialIcons
                                name="pets"
                                size={25}
                                color={cores.branco}
                            />
                        </View>

                        <Text style={styles.contadorAnimais}>
                            {animais.length} amiguinhos
                        </Text>

                        <View style={styles.gradeAnimais}>
                            {animais.map(animal => (
                                <View
                                    key={animal.id}
                                    style={[
                                        styles.cardAnimal,
                                        {
                                            width: celular
                                                ? '100%'
                                                : tablet
                                                    ? '47%'
                                                    : '31.5%'
                                        }
                                    ]}
                                >
                                    <View style={styles.areaImagemCard}>
                                        <Image
                                            source={{ uri: animal.imagem }}
                                            style={styles.imagemCard}
                                            resizeMode="cover"
                                        />

                                        <Pressable
                                            style={[
                                                styles.botaoFavorito,
                                                favoritos.includes(animal.id) &&
                                                styles.favoritoAtivo
                                            ]}
                                            onPress={() =>
                                                alternarFavorito(animal.id)
                                            }
                                        >
                                            <MaterialIcons
                                                name="star"
                                                size={23}
                                                color={
                                                    favoritos.includes(animal.id)
                                                        ? cores.branco
                                                        : '#D18C53'
                                                }
                                            />
                                        </Pressable>

                                        {favoritos.includes(animal.id) && (
                                            <View style={styles.etiquetaFavorito}>
                                                <MaterialIcons
                                                    name="favorite"
                                                    size={13}
                                                    color={cores.marromClaro}
                                                />

                                                <Text style={styles.textoFavorito}>
                                                    Favorito
                                                </Text>
                                            </View>
                                        )}
                                    </View>

                                    <View style={styles.infoCard}>
                                        <Text style={styles.nomeCard}>
                                            {animal.nome}
                                        </Text>

                                        <Text style={styles.dadosCard}>
                                            {animal.idade} • Porte {animal.porte}
                                        </Text>

                                        <Text style={styles.descricaoCard}>
                                            {animal.descricao}
                                        </Text>

                                        <Pressable
                                            style={styles.botaoPerfil}
                                            onPress={() => verPerfil(animal)}
                                        >
                                            <Text style={styles.textoBotaoPerfil}>
                                                Ver perfil
                                            </Text>

                                            <MaterialIcons
                                                name="arrow-forward"
                                                size={17}
                                                color={cores.marromClaro}
                                            />
                                        </Pressable>
                                    </View>
                                </View>
                            ))}
                        </View>

                        <Pressable
                            style={styles.botaoTodos}
                            onPress={abrirListaPets}
                        >
                            <Text style={styles.textoBotaoTodos}>
                                Conhecer todos os animais
                            </Text>

                            <MaterialIcons
                                name="arrow-forward"
                                size={18}
                                color={cores.branco}
                            />
                        </Pressable>
                    </View>
                </View>

                {/* COMO FUNCIONA */}
                <View style={styles.secaoComoFunciona}>
                    <View style={[
                        styles.caixaComoFunciona,
                        { width: larguraConteudo }
                    ]}>
                        <Text style={styles.tituloComoFunciona}>
                            <MaterialIcons
                                name="star"
                                size={22}
                                color={cores.marromClaro}
                            />
                            {' '}Como funciona?
                        </Text>

                        <View style={[
                            styles.gradeEtapas,
                            { flexDirection: celular ? 'column' : 'row' }
                        ]}>
                            {etapas.map((etapa, index) => (
                                <View
                                    key={etapa.numero}
                                    style={[
                                        styles.etapa,
                                        !celular && index > 0 && styles.etapaBorda
                                    ]}
                                >
                                    <View style={styles.iconeEtapa}>
                                        <MaterialIcons
                                            name={etapa.icone}
                                            size={40}
                                            color={cores.marrom}
                                        />
                                    </View>

                                    <Text style={styles.numeroEtapa}>
                                        ETAPA {etapa.numero}
                                    </Text>

                                    <Text style={styles.tituloEtapa}>
                                        {etapa.titulo}
                                    </Text>

                                    <Text style={styles.descricaoEtapa}>
                                        {etapa.descricao}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    </View>
                </View>

                {/* CHAMADA PARA A ADOÇÃO */}
                <View style={styles.secaoChamada}>
                    <MaterialIcons
                        name="pets"
                        size={38}
                        color={cores.marromClaro}
                    />

                    <Text style={styles.tituloChamada}>
                        Um lar muda tudo!
                    </Text>

                    <Text style={styles.descricaoChamada}>
                        Seu próximo melhor amigo pode estar esperando por você.
                        Adote com responsabilidade e transforme uma vida.
                    </Text>

                    <Pressable
                        style={styles.botaoChamada}
                        onPress={abrirListaPets}
                    >
                        <Text style={styles.textoBotaoChamada}>
                            Quero fazer a diferença
                        </Text>
                    </Pressable>
                </View>

                {/* CONTATO */}
                <View
                    style={styles.secaoContato}
                    onLayout={(event) => {
                        posicoesSecoes.current.contato =
                            event.nativeEvent.layout.y;
                    }}
                >
                    <View style={{ width: larguraConteudo }}>
                        <View style={styles.cabecalhoContato}>
                            <MaterialIcons
                                name="mail"
                                size={27}
                                color={cores.marromClaro}
                            />

                            <Text style={styles.tituloContato}>
                                Entre em contato
                            </Text>
                        </View>

                        <Text style={styles.subtituloContato}>
                            Tem alguma dúvida, sugestão ou deseja ajudar?
                            Ficaremos felizes em conversar com você!
                        </Text>

                        <View style={[
                            styles.conteudoContato,
                            {
                                flexDirection: celular ? 'column' : 'row'
                            }
                        ]}>
                            <View style={styles.informacoesContato}>
                                <Text style={styles.tituloInformacoes}>
                                    Vamos conversar?
                                </Text>

                                <Text style={styles.textoInformacoes}>
                                    Sua participação é muito importante para
                                    continuarmos ajudando animais que precisam
                                    de uma nova oportunidade.
                                </Text>

                                <View style={styles.itemInformacaoContato}>
                                    <View style={styles.iconeContato}>
                                        <MaterialIcons
                                            name="email"
                                            size={22}
                                            color={cores.branco}
                                        />
                                    </View>

                                    <View>
                                        <Text style={styles.labelContato}>
                                            E-mail
                                        </Text>

                                        <Text style={styles.valorContato}>
                                            apoio.pet@gmail.com
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.itemInformacaoContato}>
                                    <View style={styles.iconeContato}>
                                        <MaterialIcons
                                            name="phone"
                                            size={22}
                                            color={cores.branco}
                                        />
                                    </View>

                                    <View>
                                        <Text style={styles.labelContato}>
                                            Telefone
                                        </Text>

                                        <Text style={styles.valorContato}>
                                            (18) 92812-6019
                                        </Text>
                                    </View>
                                </View>

                                <Pressable
                                    style={styles.botaoEmail}
                                    onPress={abrirContato}
                                >
                                    <MaterialIcons
                                        name="send"
                                        size={18}
                                        color={cores.branco}
                                    />

                                    <Text style={styles.textoBotaoEmail}>
                                        Enviar um e-mail
                                    </Text>
                                </Pressable>
                            </View>

                            <View style={styles.formularioContato}>
                                <Text style={styles.tituloFormularioContato}>
                                    Envie sua mensagem
                                </Text>

                                <Text style={styles.labelFormulario}>
                                    Nome completo
                                </Text>

                                <TextInput
                                    style={styles.inputContato}
                                    placeholder="Digite seu nome"
                                    placeholderTextColor="#A58C7D"
                                    value={formContato.nome}
                                    onChangeText={(valor) =>
                                        alterarContato('nome', valor)
                                    }
                                />

                                <Text style={styles.labelFormulario}>
                                    E-mail
                                </Text>

                                <TextInput
                                    style={styles.inputContato}
                                    placeholder="seu@email.com"
                                    placeholderTextColor="#A58C7D"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    value={formContato.email}
                                    onChangeText={(valor) =>
                                        alterarContato('email', valor)
                                    }
                                />

                                <Text style={styles.labelFormulario}>
                                    Assunto
                                </Text>

                                <TextInput
                                    style={styles.inputContato}
                                    placeholder="Qual é o assunto?"
                                    placeholderTextColor="#A58C7D"
                                    value={formContato.assunto}
                                    onChangeText={(valor) =>
                                        alterarContato('assunto', valor)
                                    }
                                />

                                <Text style={styles.labelFormulario}>
                                    Mensagem
                                </Text>

                                <TextInput
                                    style={[
                                        styles.inputContato,
                                        styles.inputMensagem
                                    ]}
                                    placeholder="Escreva sua mensagem..."
                                    placeholderTextColor="#A58C7D"
                                    multiline
                                    textAlignVertical="top"
                                    value={formContato.mensagem}
                                    onChangeText={(valor) =>
                                        alterarContato('mensagem', valor)
                                    }
                                />

                                <Pressable
                                    style={styles.botaoEnviarContato}
                                    onPress={enviarMensagem}
                                >
                                    <Text style={styles.textoBotaoEnviarContato}>
                                        Enviar mensagem
                                    </Text>

                                    <MaterialIcons
                                        name="send"
                                        size={18}
                                        color={cores.branco}
                                    />
                                </Pressable>
                            </View>
                        </View>
                    </View>
                </View>

                {/* RODAPÉ */}
                <View style={styles.rodape}>
                    <View style={[
                        styles.rodapeInterno,
                        { width: larguraConteudo }
                    ]}>
                        <View style={styles.colunaRodape}>
                            <View style={styles.logoRodape}>
                                <MaterialIcons
                                    name="pets"
                                    size={27}
                                    color={cores.branco}
                                />

                                <Text style={styles.tituloRodape}>
                                    Patas Solidárias
                                </Text>
                            </View>

                            <Text style={styles.textoRodape}>
                                Amor que acolhe,
                                {'\n'}laços que transformam.
                            </Text>
                        </View>

                        <View style={styles.colunaRodape}>
                            <Text style={styles.subtituloRodape}>
                                Fale Conosco
                            </Text>

                            <Pressable
                                style={styles.itemContato}
                                onPress={() =>
                                    Linking.openURL('tel:+5518928126019')
                                }
                            >
                                <MaterialIcons
                                    name="phone"
                                    size={17}
                                    color={cores.branco}
                                />

                                <Text style={styles.textoContato}>
                                    (18) 92812-6019
                                </Text>
                            </Pressable>

                            <Pressable
                                style={styles.itemContato}
                                onPress={abrirContato}
                            >
                                <MaterialIcons
                                    name="email"
                                    size={17}
                                    color={cores.branco}
                                />

                                <Text style={styles.textoContato}>
                                    apoio.pet@gmail.com
                                </Text>
                            </Pressable>

                            <View style={styles.itemContato}>
                                <MaterialIcons
                                    name="location-on"
                                    size={17}
                                    color={cores.branco}
                                />

                                <Text style={styles.textoContato}>
                                    Rua das Patinhas, 123
                                    {'\n'}São Paulo - SP
                                </Text>
                            </View>
                        </View>

                        <View style={styles.colunaRodape}>
                            <Text style={styles.subtituloRodape}>
                                Redes Sociais
                            </Text>

                            <View style={styles.redesSociais}>
                                <Pressable
                                    style={styles.botaoRede}
                                    onPress={() =>
                                        Linking.openURL('https://www.facebook.com/')
                                    }
                                >
                                    <MaterialIcons
                                        name="facebook"
                                        size={23}
                                        color={cores.marrom}
                                    />
                                </Pressable>

                                <Pressable
                                    style={styles.botaoRede}
                                    onPress={() =>
                                        Linking.openURL('https://www.instagram.com/')
                                    }
                                >
                                    <MaterialIcons
                                        name="camera-alt"
                                        size={23}
                                        color={cores.marrom}
                                    />
                                </Pressable>
                            </View>

                            <Text style={styles.textoRodape}>
                                Acompanhe nossas ações e ajude a divulgar
                                a adoção responsável.
                            </Text>
                        </View>
                    </View>

                    <View style={styles.direitos}>
                        <Text style={styles.textoDireitos}>
                            © {new Date().getFullYear()} Patas Solidárias.
                            Todos os direitos reservados.
                        </Text>
                    </View>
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

    scroll: {
        flexGrow: 1
    },

    cabecalho: {
        backgroundColor: cores.cabecalho,
        borderBottomWidth: 1,
        borderBottomColor: cores.borda,
        alignItems: 'center',
        zIndex: 10
    },

    cabecalhoInterno: {
        minHeight: 76,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        paddingVertical: 10,
        gap: 12
    },

    logo: {
        flexDirection: 'row',
        alignItems: 'center'
    },

    logoCirculo: {
        width: 55,
        height: 55,
        borderRadius: 30,
        backgroundColor: cores.branco,
        alignItems: 'center',
        justifyContent: 'center'
    },

    logoTextoPequeno: {
        fontSize: 5,
        fontWeight: 'bold',
        color: cores.marrom
    },

    menuDesktop: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 22
    },

    menuTexto: {
        color: cores.texto,
        fontSize: 13,
        fontWeight: '600'
    },

    acoesCabecalho: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16
    },

    botaoCabecalho: {
        backgroundColor: cores.marrom,
        paddingVertical: 11,
        paddingHorizontal: 20,
        borderRadius: 11
    },

    textoBotaoCabecalho: {
        color: cores.branco,
        fontSize: 13,
        fontWeight: 'bold'
    },

    botaoSair: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5
    },

    botaoMenu: {
        padding: 8
    },

    menuMobile: {
        width: '100%',
        backgroundColor: cores.cabecalho,
        padding: 18,
        gap: 17,
        borderTopWidth: 1,
        borderTopColor: cores.borda
    },

    menuMobileTexto: {
        color: cores.marrom,
        fontSize: 15,
        fontWeight: '600'
    },

    banner: {
        backgroundColor: '#F1DFC9',
        alignItems: 'center',
        paddingVertical: 30
    },

    bannerInterno: {
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 25
    },

    bannerTexto: {
        paddingVertical: 15,
        alignItems: 'flex-start'
    },

    selo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        backgroundColor: cores.branco,
        borderWidth: 1,
        borderColor: '#D5B18D',
        borderRadius: 20,
        paddingVertical: 7,
        paddingHorizontal: 12,
        marginBottom: 17
    },

    seloTexto: {
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 1,
        color: cores.marromClaro
    },

    tituloBanner: {
        color: cores.texto,
        fontWeight: 'bold',
        lineHeight: 47,
        maxWidth: 450
    },

    descricaoBanner: {
        color: cores.textoClaro,
        fontSize: 15,
        lineHeight: 24,
        marginTop: 15,
        maxWidth: 400
    },

    botaoPrincipal: {
        backgroundColor: cores.marrom,
        borderRadius: 11,
        paddingVertical: 14,
        paddingHorizontal: 19,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 22
    },

    textoBotaoPrincipal: {
        color: cores.branco,
        fontSize: 14,
        fontWeight: 'bold'
    },

    bannerImagens: {
        minHeight: 270,
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'center',
        gap: 8
    },

    imagemBannerCachorro: {
        width: '53%',
        height: 250,
        borderTopLeftRadius: 130,
        borderTopRightRadius: 130,
        overflow: 'hidden'
    },

    imagemBannerGato: {
        width: '43%',
        height: 220,
        borderTopLeftRadius: 120,
        borderTopRightRadius: 120,
        overflow: 'hidden'
    },

    imagemBanner: {
        width: '100%',
        height: '100%'
    },

    // SOBRE
    secaoSobre: {
        backgroundColor: '#FFFAF5',
        paddingVertical: 50,
        alignItems: 'center'
    },

    cabecalhoSobre: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10
    },

    tituloSobre: {
        fontSize: 28,
        fontWeight: 'bold',
        color: cores.marrom
    },

    subtituloSobre: {
        textAlign: 'center',
        color: cores.textoClaro,
        fontSize: 15,
        marginTop: 10,
        marginBottom: 30
    },

    conteudoSobre: {
        alignItems: 'center',
        gap: 30
    },

    textoSobreContainer: {
        flex: 1,
        gap: 15
    },

    textoSobre: {
        color: cores.textoClaro,
        fontSize: 15,
        lineHeight: 25,
        textAlign: 'justify'
    },

    imagemSobreContainer: {
        flex: 1,
        width: '100%',
        height: 300,
        borderRadius: 18,
        overflow: 'hidden'
    },

    imagemSobre: {
        width: '100%',
        height: '100%'
    },

    gradeValores: {
        gap: 18,
        marginTop: 35
    },

    cardValor: {
        flex: 1,
        backgroundColor: cores.branco,
        borderWidth: 1,
        borderColor: cores.borda,
        borderRadius: 15,
        padding: 22,
        alignItems: 'center',
        gap: 12
    },

    tituloValor: {
        color: cores.marrom,
        fontSize: 18,
        fontWeight: 'bold'
    },

    textoValor: {
        color: cores.textoClaro,
        fontSize: 13,
        lineHeight: 21,
        textAlign: 'center'
    },

    fraseSobre: {
        backgroundColor: cores.destaque,
        borderRadius: 13,
        padding: 20,
        marginTop: 30,
        alignItems: 'center',
        gap: 10
    },

    textoFraseSobre: {
        color: cores.marrom,
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
        lineHeight: 24
    },

    // ANIMAIS
    secaoAnimais: {
        backgroundColor: '#E9C8AC',
        paddingVertical: 40,
        alignItems: 'center'
    },

    secaoInterna: {
        alignItems: 'center'
    },

    tituloSecao: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        marginBottom: 10
    },

    tituloSecaoTexto: {
        color: cores.branco,
        fontSize: 25,
        fontWeight: 'bold',
        textAlign: 'center'
    },

    contadorAnimais: {
        backgroundColor: cores.branco,
        color: cores.marromClaro,
        paddingVertical: 6,
        paddingHorizontal: 13,
        borderRadius: 20,
        fontSize: 12,
        marginBottom: 25
    },

    gradeAnimais: {
        width: '100%',
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 18
    },

    cardAnimal: {
        backgroundColor: '#FFF7ED',
        borderRadius: 13,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#E4C6AA',
        marginBottom: 5
    },

    areaImagemCard: {
        height: 205,
        position: 'relative'
    },

    imagemCard: {
        width: '100%',
        height: '100%'
    },

    botaoFavorito: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 40,
        height: 40,
        borderRadius: 25,
        backgroundColor: cores.branco,
        alignItems: 'center',
        justifyContent: 'center'
    },

    favoritoAtivo: {
        backgroundColor: cores.marromClaro
    },

    etiquetaFavorito: {
        position: 'absolute',
        bottom: 10,
        left: 10,
        backgroundColor: cores.branco,
        borderRadius: 15,
        paddingHorizontal: 10,
        paddingVertical: 5,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4
    },

    textoFavorito: {
        color: cores.marromClaro,
        fontSize: 11,
        fontWeight: 'bold'
    },

    infoCard: {
        padding: 16
    },

    nomeCard: {
        color: cores.texto,
        fontSize: 19,
        fontWeight: 'bold'
    },

    dadosCard: {
        color: '#9B7968',
        fontSize: 12,
        marginTop: 5
    },

    descricaoCard: {
        color: '#98786A',
        fontSize: 13,
        lineHeight: 20,
        marginTop: 13,
        minHeight: 40
    },

    botaoPerfil: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: cores.destaque,
        borderWidth: 1,
        borderColor: '#DFA579',
        borderRadius: 9,
        padding: 11,
        marginTop: 13
    },

    textoBotaoPerfil: {
        color: '#8C5638',
        fontWeight: 'bold',
        fontSize: 13
    },

    botaoTodos: {
        backgroundColor: cores.marrom,
        borderRadius: 11,
        paddingVertical: 14,
        paddingHorizontal: 22,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        marginTop: 30
    },

    textoBotaoTodos: {
        color: cores.branco,
        fontWeight: 'bold',
        fontSize: 14
    },

    // COMO FUNCIONA
    secaoComoFunciona: {
        backgroundColor: '#FFFAF5',
        alignItems: 'center',
        paddingVertical: 45
    },

    caixaComoFunciona: {
        backgroundColor: '#FFE3CC',
        padding: 25,
        borderRadius: 12
    },

    tituloComoFunciona: {
        color: cores.marromClaro,
        fontSize: 25,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 35
    },

    gradeEtapas: {
        justifyContent: 'space-around',
        gap: 25
    },

    etapa: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 10
    },

    etapaBorda: {
        borderLeftWidth: 1,
        borderLeftColor: '#D7AD8B'
    },

    iconeEtapa: {
        width: 95,
        height: 95,
        borderRadius: 55,
        backgroundColor: '#E8BB98',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 18
    },

    numeroEtapa: {
        color: '#B07A50',
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 1,
        marginBottom: 7
    },

    tituloEtapa: {
        color: cores.texto,
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center'
    },

    descricaoEtapa: {
        color: '#896C5F',
        fontSize: 13,
        lineHeight: 21,
        textAlign: 'center',
        marginTop: 10,
        maxWidth: 250
    },

    // CHAMADA PARA ADOÇÃO
    secaoChamada: {
        backgroundColor: '#E7C8AD',
        padding: 40,
        alignItems: 'center'
    },

    tituloChamada: {
        color: cores.texto,
        fontSize: 27,
        fontWeight: 'bold',
        marginTop: 12,
        textAlign: 'center'
    },

    descricaoChamada: {
        color: cores.textoClaro,
        fontSize: 14,
        lineHeight: 22,
        textAlign: 'center',
        maxWidth: 500,
        marginTop: 12
    },

    botaoChamada: {
        backgroundColor: cores.marromClaro,
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 11,
        marginTop: 22
    },

    textoBotaoChamada: {
        color: cores.branco,
        fontSize: 14,
        fontWeight: 'bold'
    },

    // CONTATO
    secaoContato: {
        backgroundColor: '#F1DFC9',
        paddingVertical: 50,
        alignItems: 'center'
    },

    cabecalhoContato: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10
    },

    tituloContato: {
        color: cores.marrom,
        fontSize: 28,
        fontWeight: 'bold'
    },

    subtituloContato: {
        color: cores.textoClaro,
        textAlign: 'center',
        fontSize: 14,
        lineHeight: 22,
        marginTop: 12,
        marginBottom: 30
    },

    conteudoContato: {
        gap: 25,
        alignItems: 'stretch'
    },

    informacoesContato: {
        flex: 1,
        backgroundColor: cores.marrom,
        borderRadius: 16,
        padding: 25,
        justifyContent: 'center'
    },

    tituloInformacoes: {
        color: cores.branco,
        fontSize: 23,
        fontWeight: 'bold',
        marginBottom: 13
    },

    textoInformacoes: {
        color: '#EAD8CA',
        fontSize: 14,
        lineHeight: 23,
        marginBottom: 25
    },

    itemInformacaoContato: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 13,
        marginBottom: 20
    },

    iconeContato: {
        width: 43,
        height: 43,
        borderRadius: 25,
        backgroundColor: cores.marromClaro,
        alignItems: 'center',
        justifyContent: 'center'
    },

    labelContato: {
        color: '#EAD8CA',
        fontSize: 12,
        marginBottom: 4
    },

    valorContato: {
        color: cores.branco,
        fontSize: 14,
        fontWeight: '600'
    },

    botaoEmail: {
        backgroundColor: cores.marromClaro,
        borderRadius: 10,
        padding: 13,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 9,
        marginTop: 10
    },

    textoBotaoEmail: {
        color: cores.branco,
        fontWeight: 'bold',
        fontSize: 13
    },

    formularioContato: {
        flex: 1,
        backgroundColor: cores.branco,
        borderRadius: 16,
        padding: 25,
        borderWidth: 1,
        borderColor: cores.borda
    },

    tituloFormularioContato: {
        color: cores.marrom,
        fontSize: 21,
        fontWeight: 'bold',
        marginBottom: 22
    },

    labelFormulario: {
        color: cores.texto,
        fontSize: 13,
        fontWeight: 'bold',
        marginBottom: 7,
        marginTop: 12
    },

    inputContato: {
        backgroundColor: '#FFFAF5',
        borderWidth: 1,
        borderColor: cores.borda,
        borderRadius: 9,
        minHeight: 45,
        paddingHorizontal: 13,
        paddingVertical: 10,
        fontSize: 13,
        color: cores.texto
    },

    inputMensagem: {
        height: 120,
        paddingTop: 12
    },

    botaoEnviarContato: {
        backgroundColor: cores.marrom,
        borderRadius: 10,
        paddingVertical: 14,
        paddingHorizontal: 20,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        marginTop: 20
    },

    textoBotaoEnviarContato: {
        color: cores.branco,
        fontSize: 14,
        fontWeight: 'bold'
    },

    // RODAPÉ
    rodape: {
        backgroundColor: cores.marrom,
        alignItems: 'center',
        paddingTop: 35
    },

    rodapeInterno: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 30,
        paddingBottom: 30
    },

    colunaRodape: {
        flex: 1,
        minWidth: 200
    },

    logoRodape: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9
    },

    tituloRodape: {
        color: cores.branco,
        fontSize: 19,
        fontWeight: 'bold'
    },

    textoRodape: {
        color: '#EAD8CA',
        fontSize: 13,
        lineHeight: 21,
        marginTop: 12
    },

    subtituloRodape: {
        color: cores.branco,
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 15
    },

    itemContato: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        marginBottom: 13
    },

    textoContato: {
        color: '#EAD8CA',
        fontSize: 13,
        lineHeight: 20
    },

    redesSociais: {
        flexDirection: 'row',
        gap: 12
    },

    botaoRede: {
        width: 42,
        height: 42,
        borderRadius: 25,
        backgroundColor: cores.branco,
        alignItems: 'center',
        justifyContent: 'center'
    },

    direitos: {
        width: '100%',
        borderTopWidth: 1,
        borderTopColor: '#85615A',
        padding: 18,
        alignItems: 'center'
    },

    textoDireitos: {
        color: '#EAD8CA',
        fontSize: 11,
        textAlign: 'center'
    }
});