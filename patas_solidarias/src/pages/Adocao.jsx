
import React, { useState } from 'react';

import {
    View,
    Text,
    Image,
    ScrollView,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    useWindowDimensions,
    ActivityIndicator,
    Platform
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { enderecoServidor } from '../utils';

// COMPONENTE CAMPO - FORA DA TELA PRINCIPAL
function Campo({
    label,
    campo,
    placeholder,
    teclado = 'default',
    obrigatorio = false,
    valor,
    aoAlterar
}) {
    return (
        <View style={estilos.campoContainer}>
            <Text style={estilos.label}>
                {label}
                {obrigatorio && (
                    <Text style={estilos.obrigatorio}> *</Text>
                )}
            </Text>

            <TextInput
                style={estilos.input}
                value={valor}
                onChangeText={aoAlterar}
                placeholder={placeholder}
                placeholderTextColor="#AB9885"
                keyboardType={teclado}
                autoCapitalize={campo === 'email' ? 'none' : 'sentences'}
                autoCorrect={false}
            />
        </View>
    );
}

export default function Adocao({ navigation, route }) {
    const { width } = useWindowDimensions();
    const telaGrande = width >= 760;

    const [currentScreen, setCurrentScreen] = useState('detail');
    const [step, setStep] = useState(1);
    const [salvando, setSalvando] = useState(false);

    const [formData, setFormData] = useState({
        nome: '',
        email: '',
        telefone: '',
        cpf: '',
        endereco: '',
        tipoResidencia: '',
        moradia: ''
    });

    // ANIMAL SELECIONADO
    const animalSelecionado = route?.params?.animal || {
        id_animal: 0,
        nome: 'Marie',
        tipo: 'Gato',
        idade: '1 ano',
        porte: 'Médio',
        imagem: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=1000',
        status: 'Disponível'
    };

    const fotoAnimal = animalSelecionado.imagem ||
        'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=1000';

    // IDENTIFICAR AUTOMATICAMENTE O STATUS DO ANIMAL
    const statusAnimal = String(
        animalSelecionado.status_animal ||
        animalSelecionado.status ||
        'Disponível'
    )
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLowerCase();

    const animalAdotado = statusAnimal === 'adotado';

    const animalEmProcesso = [
        'em processo',
        'em andamento',
        'em analise',
        'em análise'
    ].includes(statusAnimal);

    // DESCRIÇÕES DOS ANIMAIS
    const descricoesAnimais = {
        Caramelo: 'Caramelo é um cachorrinho muito especial que está esperando uma família para compartilhar momentos de carinho, brincadeiras e companheirismo.',

        Izzy: 'Izzy é uma gatinha encantadora que merece um lar cheio de carinho, cuidado e atenção. Que tal dar uma chance para ela?',

        Luke: 'Luke é um cachorrinho jovem, cheio de energia e pronto para viver muitas aventuras ao lado de uma família amorosa.',

        Oliver: 'Oliver é um gatinho que está procurando um cantinho especial para chamar de lar. Ele espera encontrar alguém para compartilhar muito amor.',

        Anakin: 'Anakin é um cachorro que merece uma família que ofereça carinho, cuidado e espaço para muitos momentos felizes.',

        Safira: 'Safira é uma gatinha especial que está esperando uma família para receber todo o amor que merece.',

        Marie: 'Marie é uma gatinha calma, super dócil e amorosa. Adora companhia e está na espera de uma família cheia de amor!'
    };

    const descricaoAnimal =
        descricoesAnimais[animalSelecionado.nome] ||
        `${animalSelecionado.nome} está esperando uma família cheia de amor para oferecer um lar seguro e cheio de carinho!`;

    function handleChange(campo, valor) {
        setFormData((dadosAnteriores) => ({
            ...dadosAnteriores,
            [campo]: valor
        }));
    }

    // EXIBIR ALERTA EM CELULAR E WEB
    function mostrarAlerta(titulo, mensagem) {
        if (Platform.OS === 'web') {
            window.alert(`${titulo}\n\n${mensagem}`);
        } else {
            Alert.alert(titulo, mensagem);
        }
    }

    // VOLTAR ENTRE AS ETAPAS
    function voltar() {
        if (currentScreen === 'success') {
            setCurrentScreen('form');
            setStep(2);
        } else if (currentScreen === 'form') {
            if (step > 1) {
                setStep(step - 1);
            } else {
                setCurrentScreen('detail');
            }
        } else {
            navigation.goBack();
        }
    }

    // INICIAR ADOÇÃO
    function iniciarAdocao() {
        if (animalAdotado || animalEmProcesso) {
            mostrarAlerta(
                'Adoção indisponível',
                animalAdotado
                    ? 'Este animal já foi adotado e não está mais disponível.'
                    : 'Este animal já possui uma solicitação de adoção em andamento.'
            );
            return;
        }

        setCurrentScreen('form');
        setStep(1);
    }

    // VALIDAR FORMULÁRIO
    function continuarFormulario() {
        if (
            !formData.nome.trim() ||
            !formData.email.trim() ||
            !formData.telefone.trim() ||
            !formData.endereco.trim() ||
            !formData.tipoResidencia ||
            !formData.moradia
        ) {
            mostrarAlerta(
                'Campos obrigatórios',
                'Preencha todos os campos obrigatórios antes de continuar.'
            );
            return;
        }

        setStep(2);
    }

    // FINALIZAR SOLICITAÇÃO DE ADOÇÃO
    async function finalizarAdocao() {
        if (salvando) return;

        // VERIFICAR STATUS ANTES DE ENVIAR
        if (animalAdotado || animalEmProcesso) {
            mostrarAlerta(
                'Adoção indisponível',
                animalAdotado
                    ? 'Este animal já foi adotado.'
                    : 'Este animal possui uma solicitação em andamento.'
            );

            setCurrentScreen('detail');
            return;
        }

        try {
            setSalvando(true);

            // RECUPERAR USUÁRIO LOGADO
            const usuarioSalvo = await AsyncStorage.getItem('UsuarioLogado');

            if (!usuarioSalvo) {
                mostrarAlerta(
                    'Sessão expirada',
                    'Faça login novamente para solicitar uma adoção.'
                );
                return;
            }

            const dadosLogin = JSON.parse(usuarioSalvo);

            const token =
                dadosLogin.token ||
                dadosLogin.usuario?.token;

            if (!token) {
                mostrarAlerta(
                    'Erro de autenticação',
                    'Não foi possível identificar sua sessão. Faça login novamente.'
                );
                return;
            }

            // RECUPERAR IDENTIFICADOR DO ANIMAL
            const idAnimal = Number(
                animalSelecionado.id_animal ?? animalSelecionado.id
            );

            if (!idAnimal || idAnimal <= 0) {
                mostrarAlerta(
                    'Animal inválido',
                    'Não foi possível identificar o animal selecionado. Volte à lista e tente novamente.'
                );
                return;
            }

            // ENVIAR SOLICITAÇÃO PARA A API
            const resposta = await fetch(`${enderecoServidor}/adocoes`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    id_animal: idAnimal
                })
            });

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    resultado.message ||
                    resultado.error ||
                    'Não foi possível registrar a solicitação de adoção.'
                );
            }

            // SOLICITAÇÃO REGISTRADA COM SUCESSO
            setCurrentScreen('success');

        } catch (erro) {
            console.error('Erro ao solicitar adoção:', erro);

            mostrarAlerta(
                'Erro ao solicitar adoção',
                erro.message ||
                'Ocorreu um problema ao enviar sua solicitação. Tente novamente.'
            );

        } finally {
            setSalvando(false);
        }
    }

    // COMPONENTE DE OPÇÕES
    function OpcaoSelecao({ label, campo, opcoes }) {
        return (
            <View style={estilos.campoContainer}>
                <Text style={estilos.label}>
                    {label}
                    <Text style={estilos.obrigatorio}> *</Text>
                </Text>

                <View style={estilos.opcoesContainer}>
                    {opcoes.map((opcao) => (
                        <TouchableOpacity
                            key={opcao.valor}
                            style={[
                                estilos.opcao,
                                formData[campo] === opcao.valor &&
                                estilos.opcaoSelecionada
                            ]}
                            onPress={() => handleChange(campo, opcao.valor)}
                        >
                            <Text
                                style={[
                                    estilos.textoOpcao,
                                    formData[campo] === opcao.valor &&
                                    estilos.textoOpcaoSelecionada
                                ]}
                            >
                                {opcao.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
        );
    }

    return (
        <ScrollView
            style={estilos.pagina}
            contentContainerStyle={estilos.conteudoPagina}
            keyboardShouldPersistTaps="handled"
        >
            {/* CABEÇALHO */}
            <View style={estilos.header}>
                <View style={estilos.logoContainer}>
                    <MaterialIcons
                        name="pets"
                        size={30}
                        color="#6B4226"
                    />

                    <Text style={estilos.logoTexto}>
                        Patas Solidárias
                    </Text>
                </View>

                <TouchableOpacity
                    style={estilos.botaoSair}
                    onPress={() => navigation.goBack()}
                >
                    <MaterialIcons
                        name="arrow-back"
                        size={19}
                        color="#4A3221"
                    />

                    <Text style={estilos.textoSair}>Voltar</Text>
                </TouchableOpacity>
            </View>

            <View style={estilos.container}>

                {/* BOTÃO VOLTAR */}
                <TouchableOpacity
                    style={estilos.botaoVoltar}
                    onPress={voltar}
                >
                    <MaterialIcons
                        name="arrow-back"
                        size={19}
                        color="#6B4A32"
                    />

                    <Text style={estilos.textoVoltar}>
                        {currentScreen === 'form'
                            ? 'Voltar'
                            : currentScreen === 'success'
                                ? 'Voltar para revisão'
                                : 'Voltar para a página principal'}
                    </Text>
                </TouchableOpacity>

                {/* TELA DE DETALHES DO ANIMAL */}
                {currentScreen === 'detail' ? (

                    <View
                        style={[
                            estilos.cardDetalhes,
                            telaGrande && estilos.cardDetalhesGrande
                        ]}
                    >
                        <View
                            style={[
                                estilos.colunaFoto,
                                telaGrande && estilos.colunaGrande
                            ]}
                        >
                            <Image
                                source={{ uri: fotoAnimal }}
                                style={estilos.fotoPrincipal}
                                resizeMode="cover"
                            />

                            {/* BOTÃO COM BLOQUEIO AUTOMÁTICO */}
                            <TouchableOpacity
                                style={[
                                    estilos.botaoAdotar,
                                    (animalAdotado || animalEmProcesso) &&
                                    estilos.botaoAdotado
                                ]}
                                onPress={iniciarAdocao}
                                disabled={animalAdotado || animalEmProcesso}
                            >
                                <Text style={estilos.textoBotaoAdotar}>
                                    {animalAdotado
                                        ? 'Animal já adotado'
                                        : animalEmProcesso
                                            ? 'Adoção em andamento'
                                            : `Quero adotar ${animalSelecionado.nome}!`}
                                </Text>

                                <MaterialIcons
                                    name={
                                        animalAdotado
                                            ? 'favorite'
                                            : animalEmProcesso
                                                ? 'schedule'
                                                : 'pets'
                                    }
                                    size={22}
                                    color="#FFFFFF"
                                />
                            </TouchableOpacity>
                        </View>

                        <View
                            style={[
                                estilos.colunaInformacoes,
                                telaGrande && estilos.colunaGrande
                            ]}
                        >
                            <Text style={estilos.nomePet}>
                                {animalSelecionado.nome}
                            </Text>

                            {/* AVISO AUTOMÁTICO */}
                            {animalAdotado && (
                                <View style={estilos.avisoAdotado}>
                                    <MaterialIcons
                                        name="favorite"
                                        size={20}
                                        color="#FFFFFF"
                                    />

                                    <Text style={estilos.textoAvisoAdotado}>
                                        Este animal já foi adotado! ❤️
                                    </Text>
                                </View>
                            )}

                            {animalEmProcesso && (
                                <View style={estilos.avisoProcesso}>
                                    <MaterialIcons
                                        name="schedule"
                                        size={20}
                                        color="#FFFFFF"
                                    />

                                    <Text style={estilos.textoAvisoAdotado}>
                                        A adoção deste animal está em andamento.
                                    </Text>
                                </View>
                            )}

                            <Text style={estilos.descricaoPet}>
                                {animalSelecionado.idade} • Porte {animalSelecionado.porte}
                                {'\n'}
                                {animalSelecionado.tipo}
                            </Text>

                            <View style={estilos.secao}>
                                <Text style={estilos.tituloSecao}>
                                    Sobre {animalSelecionado.nome}
                                </Text>

                                <Text style={estilos.textoDescricao}>
                                    {descricaoAnimal}
                                </Text>
                            </View>

                            <View style={estilos.secao}>
                                <Text style={estilos.tituloSecao}>
                                    Informações
                                </Text>

                                {[
                                    animalSelecionado.tipo,
                                    `Idade: ${animalSelecionado.idade}`,
                                    `Porte: ${animalSelecionado.porte}`
                                ].map((item) => (
                                    <View
                                        key={item}
                                        style={estilos.itemInformacao}
                                    >
                                        <View style={estilos.iconeCheck}>
                                            <MaterialIcons
                                                name="check"
                                                size={15}
                                                color="#FFFFFF"
                                            />
                                        </View>

                                        <Text style={estilos.textoInformacao}>
                                            {item}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    </View>

                ) : currentScreen === 'success' ? (

                    /* TELA 4 - SOLICITAÇÃO FINALIZADA */

                    <View style={estilos.cardSucesso}>

                        <View style={estilos.iconeSucesso}>
                            <MaterialIcons
                                name="check"
                                size={55}
                                color="#FFFFFF"
                            />
                        </View>

                        <Text style={estilos.tituloSucesso}>
                            Solicitação enviada!
                        </Text>

                        <Text style={estilos.subtituloSucesso}>
                            Que alegria saber que você deseja oferecer
                            um novo lar para {animalSelecionado.nome}!
                        </Text>

                        <Image
                            source={{ uri: fotoAnimal }}
                            style={estilos.fotoSucesso}
                            resizeMode="cover"
                        />

                        <Text style={estilos.nomeSucesso}>
                            {animalSelecionado.nome}
                        </Text>

                        <Text style={estilos.textoSucesso}>
                            Sua solicitação de adoção foi registrada com sucesso!
                            Nossa equipe poderá analisar suas informações e
                            entrar em contato para dar continuidade ao processo.
                        </Text>

                        <View style={estilos.avisoSucesso}>
                            <MaterialIcons
                                name="favorite"
                                size={23}
                                color="#A87345"
                            />

                            <Text style={estilos.textoAvisoSucesso}>
                                Obrigado por abrir seu coração para a adoção.
                                Um novo começo pode estar esperando por vocês!
                            </Text>
                        </View>

                        <TouchableOpacity
                            style={estilos.botaoInicioSucesso}
                            onPress={() => navigation.navigate('MenuDrawer')}
                        >
                            <MaterialIcons
                                name="home"
                                size={21}
                                color="#FFFFFF"
                            />

                            <Text style={estilos.textoBotaoInicioSucesso}>
                                Voltar à página inicial
                            </Text>
                        </TouchableOpacity>

                    </View>

                ) : (

                    /* FORMULÁRIO DE ADOÇÃO */

                    <View
                        style={[
                            estilos.areaFormulario,
                            telaGrande && estilos.areaFormularioGrande
                        ]}
                    >
                        {/* RESUMO DO ANIMAL */}
                        <View
                            style={[
                                estilos.cardResumo,
                                telaGrande && estilos.cardResumoGrande
                            ]}
                        >
                            <Image
                                source={{ uri: fotoAnimal }}
                                style={estilos.fotoResumo}
                                resizeMode="cover"
                            />

                            <Text style={estilos.nomeResumo}>
                                {animalSelecionado.nome}
                            </Text>

                            <Text style={estilos.descricaoPet}>
                                {animalSelecionado.idade} • Porte {animalSelecionado.porte}
                                {'\n'}
                                {animalSelecionado.tipo}
                            </Text>

                            <Text style={estilos.tituloResumo}>
                                Sobre {animalSelecionado.nome}
                            </Text>

                            <Text style={estilos.textoDescricao}>
                                {descricaoAnimal}
                            </Text>

                            {[
                                animalSelecionado.tipo,
                                `Idade: ${animalSelecionado.idade}`,
                                `Porte: ${animalSelecionado.porte}`
                            ].map((item) => (
                                <View
                                    key={item}
                                    style={estilos.itemInformacao}
                                >
                                    <View style={estilos.iconeCheck}>
                                        <MaterialIcons
                                            name="check"
                                            size={13}
                                            color="#FFFFFF"
                                        />
                                    </View>

                                    <Text style={estilos.textoInformacao}>
                                        {item}
                                    </Text>
                                </View>
                            ))}
                        </View>

                        {/* FORMULÁRIO */}
                        <View
                            style={[
                                estilos.cardFormulario,
                                telaGrande && estilos.cardFormularioGrande
                            ]}
                        >
                            <Text style={estilos.tituloFormulario}>
                                Adotar {animalSelecionado.nome}
                            </Text>

                            <Text style={estilos.subtituloFormulario}>
                                Preencha seus dados para dar um lar cheio
                                de amor para ele(a).
                            </Text>

                            {/* ETAPAS */}
                            <View style={estilos.etapas}>
                                {[
                                    { numero: 1, texto: 'Seus dados' },
                                    { numero: 2, texto: 'Revisão' },
                                    { numero: 3, texto: 'Concluído' }
                                ].map((item) => (
                                    <View
                                        key={item.numero}
                                        style={estilos.etapa}
                                    >
                                        <View
                                            style={[
                                                estilos.numeroEtapa,
                                                step >= item.numero &&
                                                estilos.etapaAtiva
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    estilos.textoNumeroEtapa,
                                                    step >= item.numero &&
                                                    estilos.textoEtapaAtiva
                                                ]}
                                            >
                                                {item.numero}
                                            </Text>
                                        </View>

                                        <Text style={estilos.textoEtapa}>
                                            {item.texto}
                                        </Text>
                                    </View>
                                ))}
                            </View>

                            {/* ETAPA 1 - SEUS DADOS */}
                            {step === 1 && (
                                <View>
                                    <Campo
                                        label="Nome completo"
                                        campo="nome"
                                        placeholder="Seu nome completo"
                                        obrigatorio
                                        valor={formData.nome}
                                        aoAlterar={(valor) => handleChange('nome', valor)}
                                    />

                                    <Campo
                                        label="Email"
                                        campo="email"
                                        placeholder="seu@email.com"
                                        teclado="email-address"
                                        obrigatorio
                                        valor={formData.email}
                                        aoAlterar={(valor) => handleChange('email', valor)}
                                    />

                                    <Campo
                                        label="Telefone"
                                        campo="telefone"
                                        placeholder="(18) 99999-9999"
                                        teclado="phone-pad"
                                        obrigatorio
                                        valor={formData.telefone}
                                        aoAlterar={(valor) => handleChange('telefone', valor)}
                                    />

                                    <Campo
                                        label="CPF"
                                        campo="cpf"
                                        placeholder="000.000.000-00"
                                        teclado="numeric"
                                        valor={formData.cpf}
                                        aoAlterar={(valor) => handleChange('cpf', valor)}
                                    />

                                    <Campo
                                        label="Endereço completo"
                                        campo="endereco"
                                        placeholder="Rua, número, bairro, cidade..."
                                        obrigatorio
                                        valor={formData.endereco}
                                        aoAlterar={(valor) => handleChange('endereco', valor)}
                                    />

                                    <OpcaoSelecao
                                        label="Você mora em:"
                                        campo="tipoResidencia"
                                        opcoes={[
                                            { label: 'Casa', valor: 'casa' },
                                            { label: 'Apartamento', valor: 'apartamento' }
                                        ]}
                                    />

                                    <OpcaoSelecao
                                        label="Tipo de moradia:"
                                        campo="moradia"
                                        opcoes={[
                                            { label: 'Própria', valor: 'propria' },
                                            { label: 'Alugada', valor: 'alugada' }
                                        ]}
                                    />

                                    <View style={estilos.acoes}>
                                        <TouchableOpacity
                                            style={estilos.botaoCancelar}
                                            onPress={() => {
                                                setCurrentScreen('detail');
                                            }}
                                        >
                                            <Text style={estilos.textoCancelar}>
                                                Cancelar
                                            </Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={estilos.botaoContinuar}
                                            onPress={continuarFormulario}
                                        >
                                            <Text style={estilos.textoContinuar}>
                                                Continuar
                                            </Text>

                                            <MaterialIcons
                                                name="chevron-right"
                                                size={20}
                                                color="#FFFFFF"
                                            />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            )}

                            {/* ETAPA 2 - REVISÃO DOS DADOS */}
                            {step === 2 && (
                                <View style={estilos.areaEtapa}>
                                    <MaterialIcons
                                        name="description"
                                        size={45}
                                        color="#A87345"
                                    />

                                    <Text style={estilos.tituloEtapa}>
                                        Revise seus dados
                                    </Text>

                                    <Text style={estilos.textoEtapaDescricao}>
                                        Confira as informações preenchidas
                                        antes de enviar sua solicitação de adoção.
                                    </Text>

                                    {[
                                        ['Nome', formData.nome],
                                        ['Email', formData.email],
                                        ['Telefone', formData.telefone],
                                        ['CPF', formData.cpf || 'Não informado'],
                                        ['Endereço', formData.endereco],
                                        [
                                            'Residência',
                                            formData.tipoResidencia === 'casa'
                                                ? 'Casa'
                                                : 'Apartamento'
                                        ],
                                        [
                                            'Moradia',
                                            formData.moradia === 'propria'
                                                ? 'Própria'
                                                : 'Alugada'
                                        ]
                                    ].map(([titulo, valor]) => (
                                        <View
                                            key={titulo}
                                            style={estilos.linhaResumo}
                                        >
                                            <Text style={estilos.labelResumo}>
                                                {titulo}
                                            </Text>

                                            <Text style={estilos.valorResumo}>
                                                {valor}
                                            </Text>
                                        </View>
                                    ))}

                                    <View style={estilos.acoes}>
                                        <TouchableOpacity
                                            style={estilos.botaoCancelar}
                                            onPress={() => setStep(1)}
                                            disabled={salvando}
                                        >
                                            <Text style={estilos.textoCancelar}>
                                                Corrigir dados
                                            </Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={[
                                                estilos.botaoContinuar,
                                                salvando && { opacity: 0.6 }
                                            ]}
                                            onPress={finalizarAdocao}
                                            disabled={salvando}
                                        >
                                            {salvando ? (
                                                <ActivityIndicator
                                                    size="small"
                                                    color="#FFFFFF"
                                                />
                                            ) : (
                                                <MaterialIcons
                                                    name="check"
                                                    size={20}
                                                    color="#FFFFFF"
                                                />
                                            )}

                                            <Text style={estilos.textoContinuar}>
                                                {salvando
                                                    ? 'Enviando...'
                                                    : 'Confirmar solicitação'}
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            )}
                        </View>
                    </View>
                )}
            </View>

            {/* RODAPÉ */}
            <Text style={estilos.rodape}>
                Patas Solidárias • Adotar é um ato de amor
            </Text>
        </ScrollView>
    );
}

const estilos = StyleSheet.create({
    pagina: {
        flex: 1,
        backgroundColor: '#F3E8D9'
    },

    conteudoPagina: {
        flexGrow: 1,
        paddingBottom: 25
    },

    header: {
        minHeight: 75,
        backgroundColor: '#E7D4C0',
        paddingHorizontal: 25,
        paddingVertical: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10
    },

    logoTexto: {
        color: '#4A3221',
        fontSize: 21,
        fontWeight: 'bold'
    },

    botaoSair: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5
    },

    textoSair: {
        color: '#4A3221',
        fontWeight: '600'
    },

    container: {
        width: '100%',
        maxWidth: 1150,
        alignSelf: 'center',
        paddingHorizontal: 20,
        paddingTop: 22
    },

    botaoVoltar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 18
    },

    textoVoltar: {
        color: '#6B4A32',
        fontWeight: '600',
        fontSize: 13
    },

    cardDetalhes: {
        backgroundColor: '#FBF5ED',
        borderColor: '#EBDCC9',
        borderWidth: 1,
        borderRadius: 18,
        padding: 20,
        gap: 25
    },

    cardDetalhesGrande: {
        flexDirection: 'row',
        padding: 30,
        gap: 35
    },

    colunaFoto: {
        width: '100%',
        gap: 20
    },

    colunaGrande: {
        flex: 1
    },

    fotoPrincipal: {
        width: '100%',
        height: 330,
        borderRadius: 16,
        backgroundColor: '#E5D8C9'
    },

    botaoAdotar: {
        backgroundColor: '#804E29',
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10
    },

    botaoAdotado: {
        backgroundColor: '#A49A8E',
        opacity: 0.85
    },

    textoBotaoAdotar: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: 'bold'
    },

    avisoAdotado: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
        backgroundColor: '#8A9B68',
        paddingVertical: 12,
        paddingHorizontal: 15,
        borderRadius: 10,
        marginTop: 5
    },

    avisoProcesso: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
        backgroundColor: '#A87345',
        paddingVertical: 12,
        paddingHorizontal: 15,
        borderRadius: 10,
        marginTop: 5
    },

    textoAvisoAdotado: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold',
        flexShrink: 1
    },

    colunaInformacoes: {
        width: '100%',
        gap: 23
    },

    nomePet: {
        fontSize: 35,
        fontWeight: 'bold',
        color: '#3D2314'
    },

    descricaoPet: {
        fontSize: 14,
        color: '#6B5240',
        lineHeight: 22,
        marginTop: 5
    },

    secao: {
        gap: 10
    },

    tituloSecao: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#3D2314'
    },

    textoDescricao: {
        fontSize: 14,
        color: '#5C4535',
        lineHeight: 22
    },

    itemInformacao: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 10
    },

    iconeCheck: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: '#4A2311',
        justifyContent: 'center',
        alignItems: 'center'
    },

    textoInformacao: {
        color: '#3D2314',
        fontSize: 14,
        fontWeight: '600'
    },

    areaFormulario: {
        gap: 20
    },

    areaFormularioGrande: {
        flexDirection: 'row',
        alignItems: 'flex-start'
    },

    cardResumo: {
        backgroundColor: '#FBF5ED',
        borderWidth: 1,
        borderColor: '#EBDCC9',
        borderRadius: 16,
        padding: 20,
        gap: 12
    },

    cardResumoGrande: {
        width: '34%'
    },

    fotoResumo: {
        width: '100%',
        height: 220,
        borderRadius: 14,
        backgroundColor: '#E5D8C9'
    },

    nomeResumo: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#3D2314'
    },

    tituloResumo: {
        fontSize: 19,
        fontWeight: 'bold',
        color: '#3D2314',
        marginTop: 10
    },

    cardFormulario: {
        backgroundColor: '#FBF5ED',
        borderWidth: 1,
        borderColor: '#EBDCC9',
        borderRadius: 16,
        padding: 22
    },

    cardFormularioGrande: {
        flex: 1,
        padding: 30
    },

    tituloFormulario: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#3D2314'
    },

    subtituloFormulario: {
        fontSize: 13,
        color: '#6B5240',
        lineHeight: 20,
        marginTop: 5,
        marginBottom: 25
    },

    etapas: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 28
    },

    etapa: {
        alignItems: 'center',
        gap: 7
    },

    numeroEtapa: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: '#C4B19D',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FBF5ED'
    },

    etapaAtiva: {
        backgroundColor: '#804E29',
        borderColor: '#804E29'
    },

    textoNumeroEtapa: {
        color: '#7A6452',
        fontWeight: 'bold'
    },

    textoEtapaAtiva: {
        color: '#FFFFFF'
    },

    textoEtapa: {
        color: '#7A6452',
        fontSize: 11,
        fontWeight: '600'
    },

    campoContainer: {
        marginBottom: 15
    },

    label: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#3D2314',
        marginBottom: 7
    },

    obrigatorio: {
        color: '#A45D20'
    },

    input: {
        width: '100%',
        minHeight: 45,
        borderWidth: 1,
        borderColor: '#D9C5B0',
        borderRadius: 10,
        paddingHorizontal: 13,
        paddingVertical: 10,
        color: '#3D2314',
        fontSize: 13,
        backgroundColor: '#FBF5ED'
    },

    opcoesContainer: {
        flexDirection: 'row',
        gap: 10,
        flexWrap: 'wrap'
    },

    opcao: {
        borderWidth: 1,
        borderColor: '#D9C5B0',
        borderRadius: 10,
        paddingVertical: 11,
        paddingHorizontal: 20
    },

    opcaoSelecionada: {
        backgroundColor: '#804E29',
        borderColor: '#804E29'
    },

    textoOpcao: {
        color: '#6B5240',
        fontSize: 13
    },

    textoOpcaoSelecionada: {
        color: '#FFFFFF',
        fontWeight: 'bold'
    },

    acoes: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 10,
        marginTop: 20,
        flexWrap: 'wrap'
    },

    botaoCancelar: {
        borderWidth: 1,
        borderColor: '#3D2314',
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 22,
        alignItems: 'center',
        justifyContent: 'center'
    },

    textoCancelar: {
        color: '#3D2314',
        fontSize: 13,
        fontWeight: '600'
    },

    botaoContinuar: {
        backgroundColor: '#4A2E1D',
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 22,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5
    },

    textoContinuar: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: 'bold'
    },

    areaEtapa: {
        alignItems: 'center',
        paddingVertical: 20,
        gap: 15
    },

    tituloEtapa: {
        color: '#3D2314',
        fontSize: 22,
        fontWeight: 'bold'
    },

    textoEtapaDescricao: {
        color: '#6B5240',
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 10
    },

    linhaResumo: {
        width: '100%',
        borderBottomWidth: 1,
        borderBottomColor: '#EBDCC9',
        paddingVertical: 10,
        gap: 4
    },

    labelResumo: {
        color: '#8A705B',
        fontSize: 12,
        fontWeight: 'bold'
    },

    valorResumo: {
        color: '#3D2314',
        fontSize: 14
    },

    // TELA 4 - SUCESSO
    cardSucesso: {
        backgroundColor: '#FBF5ED',
        borderWidth: 1,
        borderColor: '#EBDCC9',
        borderRadius: 20,
        padding: 30,
        alignItems: 'center',
        alignSelf: 'center',
        width: '100%',
        maxWidth: 650,
        marginTop: 15,
        marginBottom: 20
    },

    iconeSucesso: {
        width: 95,
        height: 95,
        borderRadius: 50,
        backgroundColor: '#8A9B68',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20
    },

    tituloSucesso: {
        color: '#3D2314',
        fontSize: 29,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 12
    },

    subtituloSucesso: {
        color: '#6B5240',
        fontSize: 15,
        textAlign: 'center',
        lineHeight: 23,
        marginBottom: 22
    },

    fotoSucesso: {
        width: 190,
        height: 190,
        borderRadius: 18,
        backgroundColor: '#E5D8C9',
        marginBottom: 12
    },

    nomeSucesso: {
        color: '#3D2314',
        fontSize: 25,
        fontWeight: 'bold',
        marginBottom: 12
    },

    textoSucesso: {
        color: '#6B5240',
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 23,
        marginBottom: 22
    },

    avisoSucesso: {
        width: '100%',
        backgroundColor: '#F3E8D9',
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 25
    },

    textoAvisoSucesso: {
        flex: 1,
        color: '#6B5240',
        fontSize: 13,
        lineHeight: 21
    },

    botaoInicioSucesso: {
        backgroundColor: '#4A2E1D',
        borderRadius: 10,
        paddingVertical: 14,
        paddingHorizontal: 24,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
        width: '100%'
    },

    textoBotaoInicioSucesso: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold'
    },

    rodape: {
        textAlign: 'center',
        color: '#A87345',
        fontSize: 12,
        marginTop: 35,
        marginBottom: 15
    }
});