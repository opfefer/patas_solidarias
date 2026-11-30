
import React, { useState, useCallback } from 'react';

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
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
    vermelho: '#B85C50',
    amarelo: '#D6A64F',
    cinza: '#A99A8B'
};

const meses = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
];

const numero = (valor) => Number(valor || 0);

const formatarData = (data) => {
    if (!data) return 'Data não informada';

    const dataObj = new Date(data);

    if (Number.isNaN(dataObj.getTime())) {
        return 'Data não informada';
    }

    return dataObj.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        timeZone: 'UTC'
    });
};

const normalizar = (valor) =>
    String(valor || '').trim().toLowerCase();

function CartaoIndicador({ titulo, valor, icone, cor, descricao }) {
    return (
        <View style={styles.cartaoIndicador}>
            <View style={styles.linhaIndicador}>
                <View style={[styles.iconeIndicador, { backgroundColor: cor + '25' }]}>
                    <MaterialIcons name={icone} size={23} color={cor} />
                </View>

                <Text style={styles.tituloIndicador}>{titulo}</Text>
            </View>

            <Text style={styles.valorIndicador}>{valor}</Text>
            <Text style={styles.descricaoIndicador}>{descricao}</Text>
        </View>
    );
}

function CartaoSecao({ titulo, subtitulo, children, largura }) {
    return (
        <View style={[styles.cartaoSecao, largura ? { width: largura } : null]}>
            <Text style={styles.tituloSecao}>{titulo}</Text>

            {subtitulo ? (
                <Text style={styles.subtituloSecao}>{subtitulo}</Text>
            ) : null}

            {children}
        </View>
    );
}

function GraficoColunas({ dados }) {
    const valores = dados.map(item => numero(item.total));
    const maiorValor = Math.max(...valores, 1);

    return (
        <View style={styles.graficoColunas}>
            {dados.map((item, index) => {
                const altura = Math.max(
                    (numero(item.total) / maiorValor) * 145,
                    item.total > 0 ? 8 : 3
                );

                const nomeMes = meses[numero(item.numero_mes) - 1] || item.mes;

                return (
                    <View key={`${item.ano}-${item.numero_mes}`} style={styles.colunaMes}>
                        <Text style={styles.valorColuna}>{numero(item.total)}</Text>

                        <View style={styles.areaColuna}>
                            <View
                                style={[
                                    styles.barraColuna,
                                    {
                                        height: altura,
                                        backgroundColor: index === dados.length - 1
                                            ? cores.marromClaro
                                            : cores.cabecalho
                                    }
                                ]}
                            />
                        </View>

                        <Text style={styles.nomeMes}>{nomeMes}</Text>
                    </View>
                );
            })}
        </View>
    );
}

function GraficoBarras({ dados, cor = cores.marromClaro }) {
    if (!dados || dados.length === 0) {
        return <Text style={styles.textoVazio}>Nenhum dado disponível.</Text>;
    }

    const maiorValor = Math.max(
        ...dados.map(item => numero(item.total)),
        1
    );

    return (
        <View style={styles.listaBarras}>
            {dados.map((item, index) => {
                const porcentagem = (numero(item.total) / maiorValor) * 100;

                return (
                    <View key={`${item.status || item.especie || item.porte}-${index}`}>
                        <View style={styles.linhaBarra}>
                            <Text style={styles.nomeBarra} numberOfLines={1}>
                                {item.especie || item.porte || item.status || 'Não informado'}
                            </Text>

                            <Text style={styles.valorBarra}>
                                {numero(item.total)}
                            </Text>
                        </View>

                        <View style={styles.fundoBarra}>
                            <View
                                style={[
                                    styles.preenchimentoBarra,
                                    {
                                        width: `${porcentagem}%`,
                                        backgroundColor: cor
                                    }
                                ]}
                            />
                        </View>
                    </View>
                );
            })}
        </View>
    );
}

function LegendaStatus({ dados }) {
    const coresStatus = [
        cores.amarelo,
        cores.verde,
        cores.vermelho,
        cores.marromClaro,
        cores.cinza
    ];

    const total = dados.reduce(
        (soma, item) => soma + numero(item.total),
        0
    );

    if (total === 0) {
        return <Text style={styles.textoVazio}>Nenhuma adoção registrada.</Text>;
    }

    return (
        <View>
            <View style={styles.barraEmpilhada}>
                {dados.map((item, index) => (
                    <View
                        key={`${item.status}-${index}`}
                        style={{
                            flex: numero(item.total),
                            backgroundColor: coresStatus[index % coresStatus.length],
                            height: 15
                        }}
                    />
                ))}
            </View>

            <View style={styles.legendaLista}>
                {dados.map((item, index) => {
                    const porcentagem = Math.round(
                        (numero(item.total) / total) * 100
                    );

                    return (
                        <View key={`${item.status}-${index}`} style={styles.itemLegenda}>
                            <View
                                style={[
                                    styles.bolinhaLegenda,
                                    {
                                        backgroundColor:
                                            coresStatus[index % coresStatus.length]
                                    }
                                ]}
                            />

                            <Text style={styles.textoLegenda}>
                                {item.status || 'Não informado'}
                            </Text>

                            <Text style={styles.valorLegenda}>
                                {numero(item.total)} ({porcentagem}%)
                            </Text>
                        </View>
                    );
                })}
            </View>
        </View>
    );
}

export default function Relatorios() {
    const { width } = useWindowDimensions();
    const celular = width < 700;

    const [dados, setDados] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [atualizando, setAtualizando] = useState(false);
    const [erro, setErro] = useState('');

    const carregarRelatorios = async (atualizacao = false) => {
        try {
            if (atualizacao) {
                setAtualizando(true);
            } else {
                setCarregando(true);
            }

            setErro('');

            const usuarioSalvo = await AsyncStorage.getItem('UsuarioLogado');

            if (!usuarioSalvo) {
                throw new Error('Faça login novamente para acessar os relatórios.');
            }

            const dadosLogin = JSON.parse(usuarioSalvo);
            const token = dadosLogin.token || dadosLogin.usuario?.token;

            if (!token) {
                throw new Error('Token de acesso não encontrado. Entre novamente.');
            }

            const resposta = await fetch(`${enderecoServidor}/relatorios`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(resultado.error || 'Não foi possível carregar os relatórios.');
            }

            setDados(resultado);

        } catch (error) {
            console.log('Erro nos relatórios:', error);
            setErro(error.message || 'Ocorreu um erro ao carregar os relatórios.');
        } finally {
            setCarregando(false);
            setAtualizando(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            carregarRelatorios();
        }, [])
    );

    if (carregando && !dados) {
        return (
            <View style={styles.telaCarregando}>
                <ActivityIndicator size="large" color={cores.marromClaro} />
                <Text style={styles.textoCarregando}>Preparando seus relatórios...</Text>
            </View>
        );
    }

    if (erro && !dados) {
        return (
            <View style={styles.telaCarregando}>
                <MaterialIcons name="error-outline" size={48} color={cores.vermelho} />
                <Text style={styles.tituloErro}>Não foi possível abrir os relatórios</Text>
                <Text style={styles.textoErro}>{erro}</Text>

                <TouchableOpacity
                    style={styles.botaoAtualizar}
                    onPress={() => carregarRelatorios()}
                >
                    <MaterialIcons name="refresh" size={20} color={cores.branco} />
                    <Text style={styles.textoBotao}>Tentar novamente</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const geral = dados?.resumoGeral || {};
    const adocoes = dados?.resumoAdocoes || {};

    const totalAnimais = numero(geral.total_animais);
    const adotados = numero(geral.animais_adotados);

    const taxaAdocao = totalAnimais > 0
        ? Math.round((adotados / totalAnimais) * 100)
        : 0;

    const totalAdocoes = numero(adocoes.total_adocoes);
    const aprovadas = numero(adocoes.aprovadas);
    const pendentes = numero(adocoes.pendentes);
    const recusadas = numero(adocoes.recusadas);

    const dadosStatus = dados?.adocoesPorStatus || [];

    const dadosRecentes = dados?.ultimasAdocoes || [];

    return (
        <View style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.conteudo}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.cabecalho}>
                    <View style={styles.cabecalhoTexto}>
                        <Text style={styles.tituloPagina}>Relatórios</Text>
                        <Text style={styles.subtituloPagina}>
                            Acompanhe os resultados e a evolução do Patas Solidárias.
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={styles.botaoAtualizar}
                        onPress={() => carregarRelatorios(true)}
                        disabled={atualizando}
                    >
                        {atualizando ? (
                            <ActivityIndicator size="small" color={cores.branco} />
                        ) : (
                            <MaterialIcons name="refresh" size={20} color={cores.branco} />
                        )}

                        {!celular && (
                            <Text style={styles.textoBotao}>Atualizar</Text>
                        )}
                    </TouchableOpacity>
                </View>

                {erro ? (
                    <Text style={styles.avisoErro}>{erro}</Text>
                ) : null}

                <View style={styles.gradeIndicadores}>
                    <CartaoIndicador
                        titulo="Taxa de adoção"
                        valor={`${taxaAdocao}%`}
                        icone="favorite"
                        cor={cores.verde}
                        descricao="Animais adotados em relação ao total"
                    />

                    <CartaoIndicador
                        titulo="Adoções aprovadas"
                        valor={aprovadas}
                        icone="check-circle"
                        cor={cores.verde}
                        descricao="Solicitações aprovadas"
                    />

                    <CartaoIndicador
                        titulo="Aguardando análise"
                        valor={pendentes}
                        icone="hourglass-empty"
                        cor={cores.amarelo}
                        descricao="Solicitações pendentes"
                    />

                    <CartaoIndicador
                        titulo="Total de usuários"
                        valor={numero(geral.total_usuarios)}
                        icone="people"
                        cor={cores.marromClaro}
                        descricao="Pessoas cadastradas na plataforma"
                    />
                </View>

                <CartaoSecao
                    titulo="Evolução das adoções"
                    subtitulo="Adoções aprovadas nos últimos seis meses"
                >
                    <GraficoColunas dados={dados?.adocoesPorMes || []} />

                    <View style={styles.rodapeGrafico}>
                        <View style={styles.bolinhaRodape} />
                        <Text style={styles.textoRodape}>
                            Quantidade de adoções aprovadas por mês
                        </Text>
                    </View>
                </CartaoSecao>

                <View style={[styles.linhaGraficos, celular && styles.colunaGraficos]}>
                    <CartaoSecao
                        titulo="Animais por espécie"
                        subtitulo="Distribuição dos animais cadastrados"
                        largura={celular ? '100%' : '48.5%'}
                    >
                        <GraficoBarras
                            dados={dados?.animaisPorEspecie || []}
                            cor={cores.marromClaro}
                        />
                    </CartaoSecao>

                    <CartaoSecao
                        titulo="Animais por porte"
                        subtitulo="Quantidade por tamanho"
                        largura={celular ? '100%' : '48.5%'}
                    >
                        <GraficoBarras
                            dados={dados?.animaisPorPorte || []}
                            cor={cores.verde}
                        />
                    </CartaoSecao>
                </View>

                <View style={[styles.linhaGraficos, celular && styles.colunaGraficos]}>
                    <CartaoSecao
                        titulo="Situação dos animais"
                        subtitulo="Como estão os animais cadastrados"
                        largura={celular ? '100%' : '48.5%'}
                    >
                        <LegendaStatus dados={dados?.animaisPorStatus || []} />
                    </CartaoSecao>

                    <CartaoSecao
                        titulo="Situação das adoções"
                        subtitulo="Distribuição das solicitações"
                        largura={celular ? '100%' : '48.5%'}
                    >
                        <LegendaStatus dados={dadosStatus} />
                    </CartaoSecao>
                </View>

                <CartaoSecao
                    titulo="Resumo das solicitações"
                    subtitulo="Visão geral dos pedidos de adoção"
                >
                    <View style={styles.resumoSolicitacoes}>
                        <View style={styles.itemResumo}>
                            <Text style={styles.numeroResumo}>{totalAdocoes}</Text>
                            <Text style={styles.labelResumo}>Total</Text>
                        </View>

                        <View style={styles.itemResumo}>
                            <Text style={[styles.numeroResumo, { color: cores.verde }]}>
                                {aprovadas}
                            </Text>
                            <Text style={styles.labelResumo}>Aprovadas</Text>
                        </View>

                        <View style={styles.itemResumo}>
                            <Text style={[styles.numeroResumo, { color: cores.amarelo }]}>
                                {pendentes}
                            </Text>
                            <Text style={styles.labelResumo}>Pendentes</Text>
                        </View>

                        <View style={styles.itemResumo}>
                            <Text style={[styles.numeroResumo, { color: cores.vermelho }]}>
                                {recusadas}
                            </Text>
                            <Text style={styles.labelResumo}>Recusadas</Text>
                        </View>
                    </View>
                </CartaoSecao>

                <CartaoSecao
                    titulo="Últimas adoções"
                    subtitulo="Acompanhe as movimentações mais recentes"
                >
                    {dadosRecentes.length === 0 ? (
                        <Text style={styles.textoVazio}>
                            Ainda não existem adoções registradas.
                        </Text>
                    ) : (
                        dadosRecentes.map((item, index) => {
                            const status = normalizar(item.status_adocao);

                            const corStatus = status === 'aprovada'
                                ? cores.verde
                                : status === 'recusada'
                                    ? cores.vermelho
                                    : cores.amarelo;

                            return (
                                <View
                                    key={item.id_adocao || index}
                                    style={styles.itemHistorico}
                                >
                                    <View style={styles.iconeHistorico}>
                                        <MaterialIcons
                                            name="pets"
                                            size={22}
                                            color={cores.marromClaro}
                                        />
                                    </View>

                                    <View style={styles.dadosHistorico}>
                                        <Text style={styles.nomeAnimal}>
                                            {item.animal || 'Animal não informado'}
                                        </Text>

                                        <Text style={styles.nomeAdotante}>
                                            Adotante: {item.adotante || 'Não informado'}
                                        </Text>

                                        <Text style={styles.dataHistorico}>
                                            {formatarData(item.data_adocao)}
                                        </Text>
                                    </View>

                                    <View
                                        style={[
                                            styles.etiquetaStatus,
                                            { backgroundColor: corStatus + '25' }
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.textoStatus,
                                                { color: corStatus }
                                            ]}
                                        >
                                            {item.status_adocao || 'Pendente'}
                                        </Text>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </CartaoSecao>

                <Text style={styles.rodapePagina}>
                    Patas Solidárias • Relatórios administrativos
                </Text>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: cores.fundo
    },

    conteudo: {
        padding: 22,
        paddingBottom: 40,
        gap: 18
    },

    telaCarregando: {
        flex: 1,
        backgroundColor: cores.fundo,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 25,
        gap: 12
    },

    textoCarregando: {
        color: cores.texto,
        fontSize: 15
    },

    tituloErro: {
        color: cores.marrom,
        fontSize: 19,
        fontWeight: 'bold',
        textAlign: 'center'
    },

    textoErro: {
        color: cores.texto,
        textAlign: 'center'
    },

    cabecalho: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        marginBottom: 3
    },

    cabecalhoTexto: {
        flex: 1
    },

    tituloPagina: {
        fontSize: 28,
        fontWeight: 'bold',
        color: cores.marrom
    },

    subtituloPagina: {
        fontSize: 14,
        color: cores.texto,
        marginTop: 5,
        lineHeight: 20
    },

    botaoAtualizar: {
        backgroundColor: cores.marrom,
        paddingHorizontal: 15,
        paddingVertical: 11,
        borderRadius: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7
    },

    textoBotao: {
        color: cores.branco,
        fontWeight: 'bold',
        fontSize: 13
    },

    gradeIndicadores: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12
    },

    cartaoIndicador: {
        backgroundColor: cores.branco,
        borderRadius: 15,
        padding: 16,
        flexGrow: 1,
        flexBasis: 175,
        minWidth: 145,
        borderWidth: 1,
        borderColor: cores.borda
    },

    linhaIndicador: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9
    },

    iconeIndicador: {
        width: 37,
        height: 37,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center'
    },

    tituloIndicador: {
        color: cores.texto,
        fontSize: 12,
        fontWeight: '600',
        flex: 1
    },

    valorIndicador: {
        color: cores.marrom,
        fontSize: 27,
        fontWeight: 'bold',
        marginTop: 13
    },

    descricaoIndicador: {
        color: cores.cinza,
        fontSize: 11,
        marginTop: 3
    },

    cartaoSecao: {
        backgroundColor: cores.branco,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: cores.borda,
        padding: 19,
        gap: 15
    },

    tituloSecao: {
        color: cores.marrom,
        fontSize: 17,
        fontWeight: 'bold'
    },

    subtituloSecao: {
        color: cores.cinza,
        fontSize: 12,
        marginTop: -10
    },

    graficoColunas: {
        height: 205,
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-around',
        paddingTop: 10
    },

    colunaMes: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-end',
        height: '100%',
        gap: 6
    },

    valorColuna: {
        color: cores.texto,
        fontSize: 11,
        fontWeight: 'bold'
    },

    areaColuna: {
        height: 150,
        width: '65%',
        justifyContent: 'flex-end',
        alignItems: 'center'
    },

    barraColuna: {
        width: '100%',
        borderTopLeftRadius: 7,
        borderTopRightRadius: 7,
        minHeight: 3
    },

    nomeMes: {
        color: cores.texto,
        fontSize: 11,
        fontWeight: '600'
    },

    rodapeGrafico: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7
    },

    bolinhaRodape: {
        width: 9,
        height: 9,
        borderRadius: 5,
        backgroundColor: cores.marromClaro
    },

    textoRodape: {
        color: cores.cinza,
        fontSize: 11
    },

    linhaGraficos: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12
    },

    colunaGraficos: {
        flexDirection: 'column'
    },

    listaBarras: {
        gap: 17,
        paddingTop: 5
    },

    linhaBarra: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 7,
        gap: 10
    },

    nomeBarra: {
        color: cores.texto,
        fontSize: 13,
        flex: 1
    },

    valorBarra: {
        color: cores.marrom,
        fontWeight: 'bold',
        fontSize: 13
    },

    fundoBarra: {
        height: 10,
        backgroundColor: cores.destaque,
        borderRadius: 10,
        overflow: 'hidden'
    },

    preenchimentoBarra: {
        height: '100%',
        borderRadius: 10
    },

    barraEmpilhada: {
        flexDirection: 'row',
        borderRadius: 10,
        overflow: 'hidden',
        backgroundColor: cores.destaque
    },

    legendaLista: {
        gap: 12,
        marginTop: 17
    },

    itemLegenda: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },

    bolinhaLegenda: {
        width: 10,
        height: 10,
        borderRadius: 5
    },

    textoLegenda: {
        color: cores.texto,
        fontSize: 12,
        flex: 1
    },

    valorLegenda: {
        color: cores.marrom,
        fontSize: 12,
        fontWeight: 'bold'
    },

    resumoSolicitacoes: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-around',
        gap: 12
    },

    itemResumo: {
        alignItems: 'center',
        flexGrow: 1,
        minWidth: 65
    },

    numeroResumo: {
        color: cores.marrom,
        fontSize: 25,
        fontWeight: 'bold'
    },

    labelResumo: {
        color: cores.cinza,
        fontSize: 11,
        marginTop: 4
    },

    itemHistorico: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: cores.destaque
    },

    iconeHistorico: {
        width: 42,
        height: 42,
        borderRadius: 12,
        backgroundColor: cores.destaque,
        alignItems: 'center',
        justifyContent: 'center'
    },

    dadosHistorico: {
        flex: 1,
        gap: 3
    },

    nomeAnimal: {
        color: cores.marrom,
        fontSize: 14,
        fontWeight: 'bold'
    },

    nomeAdotante: {
        color: cores.texto,
        fontSize: 12
    },

    dataHistorico: {
        color: cores.cinza,
        fontSize: 11
    },

    etiquetaStatus: {
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 8
    },

    textoStatus: {
        fontSize: 10,
        fontWeight: 'bold'
    },

    textoVazio: {
        color: cores.cinza,
        fontSize: 13,
        paddingVertical: 10
    },

    avisoErro: {
        color: cores.vermelho,
        backgroundColor: '#F8E5DF',
        padding: 11,
        borderRadius: 9,
        fontSize: 12
    },

    textoErro: {
        color: cores.texto,
        textAlign: 'center',
        fontSize: 13
    },

    rodapePagina: {
        textAlign: 'center',
        color: cores.cinza,
        fontSize: 11,
        marginTop: 5
    }
});