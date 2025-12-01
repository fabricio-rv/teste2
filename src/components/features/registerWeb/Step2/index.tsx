import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import lybber from "@/assets/LogoLarge.png";
import type { IPagesRegisterWeb } from "@/pages/registerWeb/RegisterWeb";
import { ButtonPersonalizado } from "../../../components/button/ButtonPersonalizado/ButtonPersonalizado";
import InputSelect from "../../../components/input/inputSelect";
import { httpClientInstance } from "../../../services/httpClientInstance";
import persistenceService from "../../../services/register/persistenceService";
import { RastreioUsuarioService } from "../../../services/register/rastreioUsuarioService";
import useRegisterStore from "../../../store/registes";
import Checkbox from "../../../utils/checkbox/index";
import { atividadeRegistro } from "../../../utils/consts";
import { formatNumeroCelular } from "../../../utils/validarNumeroCelular";
import * as S from "./styles";

const schema = z.object({
  atividadeRegistro: z
    .number()
    .min(1, "Campo obrigatório")
    .refine((value) => {
      return atividadeRegistro.some((item: { value: number }) => item.value === value);
    }, "Opção inválida."),
});

type FormData = z.infer<typeof schema>;
type StepTwoProps = {
  nextPage: (page_id: IPagesRegisterWeb) => void;
  onRegistrationComplete?: () => void;
};

export default function Step2({ nextPage }: StepTwoProps) {
  const {
    setAtividadeRegistro,
    getDadosCompletos,
    atividadeRegistro: storedAtividade,
  } = useRegisterStore();
  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [mostrarTermos, setMostrarTermos] = useState(false);
  const rastreioUsuarioService = new RastreioUsuarioService(httpClientInstance);
  const storeData = useRegisterStore.getState().getDadosCompletos();

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      atividadeRegistro: storedAtividade ? parseInt(storedAtividade, 10) : undefined,
    },
  });

  const watchedAtividade = watch("atividadeRegistro");

  const isButtonEnabled = watchedAtividade && watchedAtividade > 0 && aceitouTermos;

  const loadSavedData = useCallback(async () => {
    try {
      const savedProgress = await persistenceService.loadProgress();

      if (savedProgress?.formData.step2) {
        const { atividadeRegistro } = savedProgress.formData.step2;

        if (atividadeRegistro) {
          const atividadeNumber = parseInt(atividadeRegistro, 10);
          setValue("atividadeRegistro", atividadeNumber);
          setAtividadeRegistro(atividadeRegistro);
        }
      }
    } catch (error) {
      console.error("Erro ao carregar dados salvos do Step2:", error);
    }
  }, [setAtividadeRegistro, setValue]);

  const saveCurrentData = useCallback(async () => {
    try {
      const formData = getDadosCompletos();
      const currentAtividade = watchedAtividade;

      const step2Data = {
        atividadeRegistro: currentAtividade ? String(currentAtividade) : formData.atividadeRegistro,
        aceitouTermos: aceitouTermos,
      };

      if (step2Data.atividadeRegistro || step2Data.aceitouTermos) {
        const currentProgress = (await persistenceService.loadProgress()) || {
          currentPage: "step2",
          formData: {},
          timestamp: Date.now(),
        };

        const updatedProgress = {
          ...currentProgress,
          formData: {
            ...currentProgress.formData,
            step2: step2Data,
          },
          timestamp: Date.now(),
        };

        await persistenceService.saveProgress(updatedProgress);
      }
    } catch (error) {
      console.error("Erro ao salvar dados do Step2:", error);
    }
  }, [aceitouTermos, getDadosCompletos, watchedAtividade]);

  useEffect(() => {
    loadSavedData();
  }, [loadSavedData]);

  useEffect(() => {
    if (watchedAtividade || aceitouTermos) {
      saveCurrentData();
    }
  }, [watchedAtividade, aceitouTermos, saveCurrentData]);

  useEffect(() => {
    return () => {
      saveCurrentData();
    };
  }, [saveCurrentData]);

  const handleAtividadeChange = ({ value }: { value: string | number }) => {
    const valueNumber = typeof value === "string" ? parseInt(value, 10) : value;
    setValue("atividadeRegistro", valueNumber);
  };

  const handleTermosChange = () => {
    setAceitouTermos(!aceitouTermos);
  };

  const toggleMostrarTermos = () => {
    setMostrarTermos(!mostrarTermos);
  };

  const enviarDadosParaServidor = async () => {
    try {
      const phoneNumberFormatted = formatNumeroCelular(storeData.phoneNumber);

      const dadosParaEnviar = {
        nome: storeData.fullName,
        email: storeData.email,
        contato: phoneNumberFormatted,
        tela: "5",
        dataRastreio: new Date(),
        cidade: storeData.endereco.cidade,
        estado: storeData.endereco.estado,
      };

      await rastreioUsuarioService.exec(dadosParaEnviar);

      return true;
    } catch (error) {
      console.error("Erro ao enviar dados para o servidor:", error);
      throw error;
    }
  };

  function onSubmit() {
    handleSubmit((onValid) => {
      const atividadeString = String(onValid.atividadeRegistro);
      setAtividadeRegistro(atividadeString);

      saveCurrentData().then(() => {
        if (onValid.atividadeRegistro === 13) {
          enviarDadosParaServidor();
          nextPage("atividadeNaoRealizada");
        } else {
          nextPage("planos");
        }
      });
    })();
  }

  function onSubmitToGoBack() {
    saveCurrentData().then(() => {
      nextPage("step3");
    });
  }

  function onSubmitToGoBackTermo() {
    setMostrarTermos(false);
  }

  if (mostrarTermos) {
    return (
      <S.TermosFullScreen>
        <S.TermosHeader>
          <S.HeaderTopTermo>
            <S.LogoToGoBackTermo onClick={onSubmitToGoBackTermo}>
              <S.BackArrowTermo>‹</S.BackArrowTermo>
            </S.LogoToGoBackTermo>
            <S.TermosTitle>Política de Privacidade</S.TermosTitle>
          </S.HeaderTopTermo>
        </S.TermosHeader>

        <S.TermosContentFull>
          <S.TermosTitleMain>POLÍTICA DE PRIVACIDADE — LYBBER CONTABILIDADE</S.TermosTitleMain>
          <S.TermosInfo>Última atualização: 10 de novembro de 2025</S.TermosInfo>

          <S.TermoItemText>
            Esta Política de Privacidade descreve Nossas políticas e procedimentos sobre a coleta,
            uso, retenção, exclusão e divulgação de Suas informações quando Você usa o Serviço e
            informa sobre Seus direitos de privacidade e como a lei O protege.
          </S.TermoItemText>

          <S.TermoItemText>
            Usamos Seus Dados Pessoais para fornecer e melhorar o Serviço. Ao usar o Serviço, Você
            concorda com a coleta e uso de informações de acordo com esta Política de Privacidade.
          </S.TermoItemText>

          <S.TermoItem>
            <S.TermoItemTitle>Interpretação e Definições</S.TermoItemTitle>
            <S.TermoSubItem>
              <S.TermoSubItemTitle>Interpretação</S.TermoSubItemTitle>
              <S.TermoItemText>
                As palavras cujas letras iniciais são maiúsculas têm significados definidos nas
                seguintes condições. As seguintes definições terão o mesmo significado,
                independentemente de aparecerem no singular ou no plural.
              </S.TermoItemText>
            </S.TermoSubItem>

            <S.TermoSubItem>
              <S.TermoSubItemTitle>Definições</S.TermoSubItemTitle>
              <S.TermoItemText>Para os fins desta Política de Privacidade:</S.TermoItemText>

              <S.TermoItemText>
                <S.TermoBold>Conta</S.TermoBold> significa uma conta única criada para Você acessar
                nosso Serviço ou partes dele.
              </S.TermoItemText>

              <S.TermoItemText>
                <S.TermoBold>Afiliada</S.TermoBold> significa uma entidade que controla, é
                controlada ou está sob controle comum com uma parte, onde "controle" significa
                propriedade de 50% ou mais das ações, participação acionária ou outros títulos com
                direito a voto para eleição de diretores ou outra autoridade gestora.
              </S.TermoItemText>

              <S.TermoItemText>
                <S.TermoBold>Aplicativo</S.TermoBold> refere-se ao Lybber contabilidade, o programa
                de software fornecido pela Empresa.
              </S.TermoItemText>

              <S.TermoItemText>
                <S.TermoBold>Empresa</S.TermoBold> (referida como "a Empresa", "Nós", "Nosso" neste
                Acordo) refere-se a Lybber Gestao Financeira e Suporte Empresarial, Rua Clauce de
                Souza Lima 74, Sala 3, Villa Augusta, Guarulhos, SP, 07025171.
              </S.TermoItemText>

              <S.TermoItemText>
                <S.TermoBold>País</S.TermoBold> refere-se a: Brasil.
              </S.TermoItemText>

              <S.TermoItemText>
                <S.TermoBold>Dispositivo</S.TermoBold> significa qualquer dispositivo que possa
                acessar o Serviço, como um computador, um telefone celular ou um tablet digital.
              </S.TermoItemText>

              <S.TermoItemText>
                <S.TermoBold>Dados Pessoais</S.TermoBold> são quaisquer informações relacionadas a
                um indivíduo identificado ou identificável.
              </S.TermoItemText>

              <S.TermoItemText>
                <S.TermoBold>Serviço</S.TermoBold> refere-se ao Aplicativo.
              </S.TermoItemText>

              <S.TermoItemText>
                <S.TermoBold>Provedor de Serviço</S.TermoBold> significa qualquer pessoa física ou
                jurídica que processe os dados em nome da Empresa. Refere-se a empresas ou
                indivíduos terceirizados contratados pela Empresa para facilitar o Serviço, fornecer
                o Serviço em nome da Empresa, executar serviços relacionados ao Serviço ou auxiliar
                a Empresa a analisar como o Serviço é usado.
              </S.TermoItemText>

              <S.TermoItemText>
                <S.TermoBold>Dados de Uso</S.TermoBold> referem-se a dados coletados
                automaticamente, gerados pelo uso do Serviço ou pela própria infraestrutura do
                Serviço (por exemplo, a duração de uma visita à página).
              </S.TermoItemText>

              <S.TermoItemText>
                <S.TermoBold>Você</S.TermoBold> significa o indivíduo que acessa ou usa o Serviço,
                ou a empresa, ou outra entidade legal em nome da qual esse indivíduo está acessando
                ou usando o Serviço, conforme aplicável.
              </S.TermoItemText>
            </S.TermoSubItem>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>Coleta e Uso de Seus Dados Pessoais</S.TermoItemTitle>

            <S.TermoSubItem>
              <S.TermoSubItemTitle>Tipos de Dados Coletados</S.TermoSubItemTitle>

              <S.TermoSubItem>
                <S.TermoSubItemTitle>Dados Pessoais</S.TermoSubItemTitle>
                <S.TermoItemText>
                  Ao usar Nosso Serviço, podemos pedir que Você nos forneça certas informações de
                  identificação pessoal que podem ser usadas para entrar em contato ou
                  identificá-Lo. Informações de identificação pessoal podem incluir, mas não se
                  limitam a:
                </S.TermoItemText>
                <S.TermoItemText>• Endereço de e-mail</S.TermoItemText>
                <S.TermoItemText>• Nome e sobrenome</S.TermoItemText>
                <S.TermoItemText>• Número de telefone</S.TermoItemText>
                <S.TermoItemText>
                  • Endereço, Estado, Província, CEP/Código postal, Cidade
                </S.TermoItemText>
                <S.TermoItemText>• Dados de Uso</S.TermoItemText>
              </S.TermoSubItem>

              <S.TermoSubItem>
                <S.TermoSubItemTitle>Dados de Uso</S.TermoSubItemTitle>
                <S.TermoItemText>
                  Os Dados de Uso são coletados automaticamente durante o uso do Serviço.
                </S.TermoItemText>
                <S.TermoItemText>
                  Os Dados de Uso podem incluir informações como o endereço de Protocolo de Internet
                  do seu Dispositivo (por exemplo, endereço IP), tipo de navegador, versão do
                  navegador, as páginas do nosso Serviço que Você visita, a hora e a data da sua
                  visita, o tempo gasto nessas páginas, identificadores exclusivos de dispositivos e
                  outros dados de diagnóstico.
                </S.TermoItemText>
                <S.TermoItemText>
                  Quando Você acessa o Serviço por ou através de um dispositivo móvel, podemos
                  coletar certas informações automaticamente, incluindo, mas não se limitando a, o
                  tipo de dispositivo móvel que Você usa, o ID exclusivo do seu dispositivo móvel, o
                  endereço IP do seu dispositivo móvel, o seu sistema operacional móvel, o tipo de
                  navegador de Internet móvel que Você usa, identificadores exclusivos de
                  dispositivos e outros dados de diagnóstico.
                </S.TermoItemText>
                <S.TermoItemText>
                  Também podemos coletar informações que seu navegador envia sempre que Você visita
                  nosso Serviço ou quando Você acessa o Serviço por ou através de um dispositivo
                  móvel.
                </S.TermoItemText>
              </S.TermoSubItem>

              <S.TermoSubItem>
                <S.TermoSubItemTitle>
                  Informações Coletadas durante o Uso do Aplicativo
                </S.TermoSubItemTitle>
                <S.TermoItemText>
                  Durante o uso do nosso Aplicativo, para fornecer recursos do nosso Aplicativo,
                  podemos coletar, com sua permissão prévia:
                </S.TermoItemText>
                <S.TermoItemText>
                  • Imagens e outras informações da câmera e biblioteca de fotos do seu Dispositivo.
                </S.TermoItemText>
                <S.TermoItemText>
                  Usamos essas informações para fornecer recursos do nosso Serviço, melhorar e
                  personalizar nosso Serviço. As informações podem ser carregadas nos servidores da
                  Empresa e/ou no servidor de um Provedor de Serviços ou podem ser simplesmente
                  armazenadas no seu Dispositivo.
                </S.TermoItemText>
                <S.TermoItemText>
                  Você pode ativar ou desativar o acesso a essas informações a qualquer momento,
                  através das configurações do seu Dispositivo.
                </S.TermoItemText>
              </S.TermoSubItem>
            </S.TermoSubItem>

            <S.TermoSubItem>
              <S.TermoSubItemTitle>Uso de Seus Dados Pessoais</S.TermoSubItemTitle>
              <S.TermoItemText>
                A Empresa pode usar Dados Pessoais para os seguintes fins:
              </S.TermoItemText>
              <S.TermoItemText>
                • <S.TermoBold>Para fornecer e manter nosso Serviço:</S.TermoBold> incluindo para
                monitorar o uso do nosso Serviço.
              </S.TermoItemText>
              <S.TermoItemText>
                • <S.TermoBold>Para gerenciar Sua Conta:</S.TermoBold> gerenciar Seu registro como
                usuário do Serviço. Os Dados Pessoais fornecidos podem dar-Lhe acesso a diferentes
                funcionalidades do Serviço que estão disponíveis para Você como usuário registrado.
              </S.TermoItemText>
              <S.TermoItemText>
                • <S.TermoBold>Para a execução de um contrato:</S.TermoBold> o desenvolvimento,
                conformidade e realização do contrato de compra dos produtos, itens ou serviços que
                Você adquiriu ou de qualquer outro contrato conosco através do Serviço.
              </S.TermoItemText>
              <S.TermoItemText>
                • <S.TermoBold>Para entrar em contato com Você:</S.TermoBold> Para entrar em contato
                com Você por e-mail, telefonemas, SMS ou outras formas equivalentes de comunicação
                eletrônica, como notificações push de um aplicativo móvel sobre atualizações ou
                comunicações informativas relacionadas às funcionalidades, produtos ou serviços
                contratados, incluindo as atualizações de segurança, quando necessário ou razoável
                para sua implementação.
              </S.TermoItemText>
              <S.TermoItemText>
                •{" "}
                <S.TermoBold>
                  Para fornecer a Você notícias, ofertas especiais e informações gerais:
                </S.TermoBold>{" "}
                sobre outros bens, serviços e eventos que oferecemos semelhantes àqueles que Você já
                comprou ou perguntou, a menos que Você tenha optado por não receber tais
                informações.
              </S.TermoItemText>
              <S.TermoItemText>
                • <S.TermoBold>Para gerenciar Seus pedidos:</S.TermoBold> Para atender e gerenciar
                Seus pedidos para Nós.
              </S.TermoItemText>
              <S.TermoItemText>
                • <S.TermoBold>Para transferências de negócios:</S.TermoBold> Podemos usar Suas
                informações para avaliar ou conduzir uma fusão, desinvestimento, reestruturação,
                reorganização, dissolução ou outra venda ou transferência de alguns ou todos os
                Nossos ativos, seja em funcionamento ou como parte de falência, liquidação ou
                processo semelhante, no qual os Dados Pessoais detidos por Nós sobre os usuários do
                nosso Serviço estão entre os ativos transferidos.
              </S.TermoItemText>
              <S.TermoItemText>
                • <S.TermoBold>Para outras finalidades:</S.TermoBold> Podemos usar Suas informações
                para outras finalidades, como análise de dados, identificação de tendências de uso,
                determinação da eficácia de nossas campanhas promocionais e para avaliar e melhorar
                nosso Serviço, produtos, serviços, marketing e sua experiência.
              </S.TermoItemText>
            </S.TermoSubItem>

            <S.TermoSubItem>
              <S.TermoSubItemTitle>Compartilhamento de Dados</S.TermoSubItemTitle>
              <S.TermoItemText>
                Podemos compartilhar Suas informações pessoais nas seguintes situações:
              </S.TermoItemText>
              <S.TermoItemText>
                • <S.TermoBold>Com Provedores de Serviços:</S.TermoBold> Podemos compartilhar Suas
                informações pessoais com Provedores de Serviços para monitorar e analisar o uso do
                nosso Serviço, para entrar em contato com Você.
              </S.TermoItemText>
              <S.TermoItemText>
                • <S.TermoBold>Para transferências de negócios:</S.TermoBold> Podemos compartilhar
                ou transferir Suas informações pessoais em conexão com, ou durante as negociações
                de, qualquer fusão, venda de ativos da Empresa, financiamento ou aquisição de todo
                ou parte do Nosso negócio para outra empresa.
              </S.TermoItemText>
              <S.TermoItemText>
                • <S.TermoBold>Com Afiliadas:</S.TermoBold> Podemos compartilhar Suas informações
                com Nossas afiliadas, caso em que exigiremos que essas afiliadas cumpram esta
                Política de Privacidade. As afiliadas incluem Nossa empresa-mãe e quaisquer outras
                subsidiárias, parceiros de joint venture ou outras empresas que controlamos ou que
                estão sob controle comum conosco.
              </S.TermoItemText>
              <S.TermoItemText>
                • <S.TermoBold>Com parceiros de negócios:</S.TermoBold> Podemos compartilhar Suas
                informações com Nossos parceiros de negócios para oferecer a Você determinados
                produtos, serviços ou promoções.
              </S.TermoItemText>
              <S.TermoItemText>
                • <S.TermoBold>Com outros usuários:</S.TermoBold> quando Você compartilha
                informações pessoais ou interage de outra forma nas áreas públicas com outros
                usuários, tais informações podem ser visualizadas por todos os usuários e podem ser
                publicamente distribuídas externamente.
              </S.TermoItemText>
              <S.TermoItemText>
                • <S.TermoBold>Com Seu consentimento:</S.TermoBold> Podemos divulgar Suas
                informações pessoais para qualquer outra finalidade com Seu consentimento.
              </S.TermoItemText>
            </S.TermoSubItem>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>
              1. COMPARTILHAMENTO COM TERCEIROS E PROTEÇÃO DE DADOS (ATUALIZADO)
            </S.TermoItemTitle>
            <S.TermoItemText>
              O Aplicativo utiliza serviços de terceiros para funções essenciais, tais como
              processamento de pagamentos (Stripe), análise de uso e hospedagem. Qualquer terceiro
              com quem compartilhamos dados — incluindo Stripe, provedores de análise, provedores de
              hospedagem, afiliadas ou empresas relacionadas — deve oferecer nível de proteção igual
              ou superior ao descrito nesta Política e conforme exigido pelas Diretrizes da App
              Store. A Stripe processa pagamentos e segue padrões de segurança (ex.: PCI-DSS).
              Consulte a política da Stripe para mais detalhes.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>Retenção de Seus Dados Pessoais</S.TermoItemTitle>
            <S.TermoItemText>
              A Empresa reterá Seus Dados Pessoais apenas pelo tempo necessário para os fins
              definidos nesta Política de Privacidade. Reteremos e usaremos Seus Dados Pessoais na
              medida do necessário para cumprir nossas obrigações legais (por exemplo, se formos
              obrigados a reter seus dados para cumprir as leis aplicáveis), resolver disputas e
              fazer cumprir nossos acordos e políticas legais.
            </S.TermoItemText>
            <S.TermoItemText>
              A Empresa também reterá Dados de Uso para fins de análise interna. Os Dados de Uso
              geralmente são retidos por um período mais curto, exceto quando esses dados são usados
              para fortalecer a segurança ou melhorar a funcionalidade do nosso Serviço, ou quando
              somos legalmente obrigados a reter esses dados por períodos mais longos.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>
              2. RETENÇÃO, EXCLUSÃO DE DADOS E REVOGAÇÃO DE CONSENTIMENTO (ATUALIZADO)
            </S.TermoItemTitle>
            <S.TermoItemText>
              Reteremos seus dados apenas pelo período necessário para cumprir obrigações legais,
              manter sua conta, realizar análises e prevenir fraudes. Você pode revogar o
              consentimento ou solicitar a exclusão de dados a qualquer momento através da opção
              "Excluir Conta" no Aplicativo ou contatando contato@lybber.com.br / +55 (11)
              96699-8666. Ao excluir a conta, os dados serão apagados, exceto quando exigido por
              lei; dados de pagamento podem ser retidos pela Stripe conforme obrigações legais.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>Transferência de Seus Dados Pessoais</S.TermoItemTitle>
            <S.TermoItemText>
              Suas informações, incluindo Dados Pessoais, são processadas nos escritórios
              operacionais da Empresa e em quaisquer outros locais onde as partes envolvidas no
              processamento estejam localizadas. Isso significa que essas informações podem ser
              transferidas — e mantidas — em computadores localizados fora do seu estado, província,
              país ou outra jurisdição governamental onde as leis de proteção de dados podem diferir
              daquelas de sua jurisdição.
            </S.TermoItemText>
            <S.TermoItemText>
              Seu consentimento com esta Política de Privacidade seguido do envio de tais
              informações representa Sua concordância com essa transferência.
            </S.TermoItemText>
            <S.TermoItemText>
              A Empresa tomará todas as medidas razoavelmente necessárias para garantir que Seus
              dados sejam tratados com segurança e de acordo com esta Política de Privacidade e
              nenhuma transferência de Seus Dados Pessoais ocorrerá para uma organização ou um país,
              a menos que existam controles adequados implementados, incluindo a segurança de Seus
              dados e outras informações pessoais.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>Exclusão de Seus Dados Pessoais</S.TermoItemTitle>
            <S.TermoItemText>
              Você tem o direito de excluir ou solicitar que auxiliemos na exclusão dos Dados
              Pessoais que coletamos sobre Você.
            </S.TermoItemText>
            <S.TermoItemText>
              Nosso Serviço pode dar a Você a capacidade de excluir certas informações sobre Você de
              dentro do Serviço.
            </S.TermoItemText>
            <S.TermoItemText>
              Você pode atualizar, alterar ou excluir Suas informações a qualquer momento, fazendo
              login em Sua Conta, se tiver uma, e visitando a seção de configurações da conta que
              permite gerenciar Suas informações pessoais. Você também pode entrar em contato
              conosco para solicitar acesso, corrigir ou excluir quaisquer informações pessoais que
              Você nos forneceu.
            </S.TermoItemText>
            <S.TermoItemText>
              Observe, no entanto, que podemos precisar reter certas informações quando temos uma
              obrigação legal ou base legal para isso.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>Divulgação de Seus Dados Pessoais</S.TermoItemTitle>

            <S.TermoSubItem>
              <S.TermoSubItemTitle>Transações de Negócios</S.TermoSubItemTitle>
              <S.TermoItemText>
                Se a Empresa estiver envolvida em uma fusão, aquisição ou venda de ativos, Seus
                Dados Pessoais poderão ser transferidos. Avisaremos antes que Seus Dados Pessoais
                sejam transferidos e estejam sujeitos a uma Política de Privacidade diferente.
              </S.TermoItemText>
            </S.TermoSubItem>

            <S.TermoSubItem>
              <S.TermoSubItemTitle>Aplicação da lei</S.TermoSubItemTitle>
              <S.TermoItemText>
                Sob certas circunstâncias, a Empresa pode ser obrigada a divulgar Seus Dados
                Pessoais se for exigido por lei ou em resposta a solicitações válidas de autoridades
                públicas (por exemplo, um tribunal ou uma agência governamental).
              </S.TermoItemText>
            </S.TermoSubItem>

            <S.TermoSubItem>
              <S.TermoSubItemTitle>Outros requisitos legais</S.TermoSubItemTitle>
              <S.TermoItemText>
                A Empresa pode divulgar Seus Dados Pessoais com a crença de boa fé de que tal ação é
                necessária para:
              </S.TermoItemText>
              <S.TermoItemText>• Cumprir uma obrigação legal</S.TermoItemText>
              <S.TermoItemText>
                • Proteger e defender os direitos ou propriedade da Empresa
              </S.TermoItemText>
              <S.TermoItemText>
                • Prevenir ou investigar possíveis irregularidades em conexão com o Serviço
              </S.TermoItemText>
              <S.TermoItemText>
                • Proteger a segurança pessoal dos Usuários do Serviço ou do público
              </S.TermoItemText>
              <S.TermoItemText>• Proteger contra a responsabilidade legal</S.TermoItemText>
            </S.TermoSubItem>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>Segurança de Seus Dados Pessoais</S.TermoItemTitle>
            <S.TermoItemText>
              A segurança de Seus Dados Pessoais é importante para Nós, mas lembre-se de que nenhum
              método de transmissão pela Internet ou método de armazenamento eletrônico é 100%
              seguro. Embora nos esforcemos para usar meios comercialmente aceitáveis para proteger
              Seus Dados Pessoais, não podemos garantir sua segurança absoluta.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>Privacidade das Crianças</S.TermoItemTitle>
            <S.TermoItemText>
              Nosso Serviço não se dirige a menores de 13 anos. Não coletamos intencionalmente
              informações de identificação pessoal de menores de 13 anos. Se Você é um pai ou
              responsável e está ciente de que seu filho nos forneceu Dados Pessoais, entre em
              contato conosco. Se tomarmos conhecimento de que coletamos Dados Pessoais de qualquer
              pessoa com menos de 13 anos sem verificação do consentimento dos pais, tomaremos
              medidas para remover essas informações de nossos servidores.
            </S.TermoItemText>
            <S.TermoItemText>
              Se precisarmos contar com o consentimento como base legal para processar Suas
              informações e seu país exigir consentimento de um dos pais, podemos solicitar o
              consentimento de seus pais antes de coletar e usar essas informações.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>Links para Outros Sites</S.TermoItemTitle>
            <S.TermoItemText>
              Nosso Serviço pode conter links para outros sites que não são operados por Nós. Se
              Você clicar em um link de terceiros, será direcionado para o site desse terceiro.
              Aconselhamos vivamente que Você revise a Política de Privacidade de todos os sites que
              visitar.
            </S.TermoItemText>
            <S.TermoItemText>
              Não temos controle e não assumimos nenhuma responsabilidade pelo conteúdo, políticas
              de privacidade ou práticas de sites ou serviços de terceiros.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>3. SESSÃO ÚNICA ATIVA — LOGIN ÚNICO (NOVO)</S.TermoItemTitle>
            <S.TermoItemText>
              Por segurança, cada usuário só pode ter uma sessão ativa por vez. Fazer login em outro
              dispositivo encerrará automaticamente a sessão anterior e poderá gerar notificação ao
              usuário.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>Alterações a esta Política de Privacidade</S.TermoItemTitle>
            <S.TermoItemText>
              Podemos atualizar nossa Política de Privacidade periodicamente. Notificaremos Você
              sobre quaisquer alterações, publicando a nova Política de Privacidade nesta página.
            </S.TermoItemText>
            <S.TermoItemText>
              Informaremos Você por e-mail e/ou um aviso destacado em nosso Serviço, antes que a
              alteração se torne efetiva e atualizaremos a data "Última atualização" no topo desta
              Política de Privacidade.
            </S.TermoItemText>
            <S.TermoItemText>
              Recomenda-se que Você revise esta Política de Privacidade periodicamente para
              quaisquer alterações. As alterações a esta Política de Privacidade são efetivas quando
              são publicadas nesta página.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>Entre em Contato Conosco</S.TermoItemTitle>
            <S.TermoItemText>
              Se você tiver alguma dúvida sobre esta Política de Privacidade, Você pode entrar em
              contato conosco:
            </S.TermoItemText>
            <S.TermoItemText>
              • <S.TermoBold>Por e-mail:</S.TermoBold> contato@lybber.com.br
            </S.TermoItemText>
            <S.TermoItemText>
              • <S.TermoBold>Por telefone:</S.TermoBold> +55 (11) 96699-8666
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermosTitleMain>TERMOS DE USO — LYBBER CONTABILIDADE</S.TermosTitleMain>
          <S.TermosInfo>Última atualização: 10 de novembro de 2025</S.TermosInfo>

          <S.TermoItem>
            <S.TermoItemTitle>1. ACEITAÇÃO DOS TERMOS</S.TermoItemTitle>
            <S.TermoItemText>
              Ao acessar ou usar o aplicativo Lybber Contabilidade, você concorda em cumprir e ficar
              vinculado a estes Termos de Uso.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>2. CONTA E ACESSO</S.TermoItemTitle>
            <S.TermoItemText>
              Para usar o Serviço, você deve criar uma conta. Você é responsável por manter a
              confidencialidade e a segurança de suas credenciais de login e por todas as atividades
              que ocorrem sob sua conta.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>3. SESSÃO ÚNICA ATIVA (NOVO)</S.TermoItemTitle>
            <S.TermoItemText>
              Por motivos de segurança, sua conta permanecerá conectada em apenas um dispositivo por
              vez. Fazer login em um novo dispositivo encerrará automaticamente a sessão anterior.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>4. PAGAMENTOS E SERVIÇOS DE TERCEIROS</S.TermoItemTitle>
            <S.TermoItemText>
              O processamento de pagamentos é realizado pela Stripe. Ao usar o Serviço, você
              concorda com o processamento pela Stripe e com seus termos aplicáveis.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>5. RESPONSABILIDADES DO USUÁRIO</S.TermoItemTitle>
            <S.TermoItemText>
              Você concorda em não usar o Aplicativo de forma indevida, o que inclui, mas não se
              limita a: violar a segurança do sistema, realizar engenharia reversa, interferir no
              funcionamento do Serviço ou realizar atividades ilegais ou fraudulentas.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>6. EXCLUSÃO E ENCERRAMENTO DE CONTA</S.TermoItemTitle>
            <S.TermoItemText>
              Você pode excluir sua conta a qualquer momento por meio da funcionalidade disponível
              no Aplicativo ou contatando nosso suporte. Reservamo-nos o direito de suspender ou
              encerrar seu acesso ao Serviço imediatamente, sem aviso prévio, em caso de violação
              destes Termos ou para prevenção de fraudes.
            </S.TermoItemText>
          </S.TermoItem>

          <S.TermoItem>
            <S.TermoItemTitle>7. CONTATO</S.TermoItemTitle>
            <S.TermoItemText>
              Em caso de dúvidas sobre estes Termos, entre em contato conosco:
            </S.TermoItemText>
            <S.TermoItemText>
              • <S.TermoBold>E-mail:</S.TermoBold> contato@lybber.com.br
            </S.TermoItemText>
            <S.TermoItemText>
              • <S.TermoBold>Telefone:</S.TermoBold> +55 (11) 96699-8666
            </S.TermoItemText>
          </S.TermoItem>
        </S.TermosContentFull>
      </S.TermosFullScreen>
    );
  }

  return (
    <>
      <S.ContentHeader>
        <S.HeaderTop>
          <S.LogoToGoBack onClick={onSubmitToGoBack}>
            <S.BackArrow>‹</S.BackArrow>
          </S.LogoToGoBack>

          <S.LogoContainer>
            <S.LogoLybber src={lybber} alt="Lybber" />
          </S.LogoContainer>
        </S.HeaderTop>

        <S.Title>Fale mais sobre você!</S.Title>
      </S.ContentHeader>

      <S.ContentBody>
        <InputSelect
          label="Qual atividade você exerce?"
          labelColor="INPUT_LABEL_WHITE"
          fieldName="atividadeRegistro"
          data={atividadeRegistro}
          control={control}
          error={errors.atividadeRegistro?.message}
          placeholder="Selecione a atividade"
          onChange={handleAtividadeChange}
        />

        <S.TermsContainer>
          <S.CheckboxContainer onClick={handleTermosChange}>
            <Checkbox checked={aceitouTermos} onChange={handleTermosChange} variant="white">
              {" "}
            </Checkbox>
          </S.CheckboxContainer>
          <S.TermsText onClick={handleTermosChange}>
            Li e aceito a{" "}
            <S.TermsLink onClick={toggleMostrarTermos}>Política de Privacidade</S.TermsLink>
          </S.TermsText>
        </S.TermsContainer>
      </S.ContentBody>

      <S.ContentFooter>
        <ButtonPersonalizado
          title="Continuar"
          onPress={onSubmit}
          style={{ marginBottom: 20 }}
          disabled={!isButtonEnabled}
        />
      </S.ContentFooter>
    </>
  );
}
