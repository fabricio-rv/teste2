// import { Card, CardContent } from "@/components/ui/card";
// import { Admissao } from "./Admissao";
// import { CondicoesTrabalho } from "./CondicoesTrabalho";
// import { DadosBasicos } from "./DadosBasicos";
// import { DadosPessoais } from "./DadosPessoais";
// import { DadosTrabalhistas } from "./DadosTrabalhistas";
// import { Deficiencias } from "./Deficiencias";
// import { Dependentes } from "./Dependentes";
// import { Endereco } from "./Endereco";
// import { SectionTitle } from "./SectionTitle";
// import { SocioHeader } from "./SocioHeader";
// import type { SocioFormProps } from "./socio-form";

// export function SocioForm({
//   socioIndex,
//   control,
//   watch,
//   errors,
//   loadingCep,
//   loadingCities,
//   onRemove,
//   onSearchCep,
//   onSearchCities,
//   getCityOptions,
//   formatCPF,
//   formatPhone,
//   formatCEP,
//   formatCurrency,
//   adicionarDependente,
//   removerDependente,
//   calcularIdade,
//   isFirstSocio,
// }: SocioFormProps) {
//   const dependentes = watch(`socios.${socioIndex}.dependentes`) || [];

//   return (
//     <Card className="border-2">
//       <SocioHeader
//         socioIndex={socioIndex}
//         onRemove={onRemove}
//         isFirstSocio={isFirstSocio}
//         canRemove={!isFirstSocio}
//       />

//       <CardContent className="space-y-6 pt-6">
//         {/* Dados Básicos */}
//         <SectionTitle title="Dados Básicos" />
//         <DadosBasicos
//           control={control}
//           socioIndex={socioIndex}
//           errors={errors}
//           formatCPF={formatCPF}
//           formatPhone={formatPhone}
//           calcularIdade={calcularIdade}
//         />

//         {/* Endereço */}
//         <SectionTitle title="Endereço" />
//         <Endereco
//           control={control}
//           socioIndex={socioIndex}
//           errors={errors}
//           loadingCep={loadingCep[socioIndex]}
//           onSearchCep={(cep) => onSearchCep(cep, socioIndex)}
//           formatCEP={formatCEP}
//         />

//         {/* Dados Pessoais */}
//         <SectionTitle title="Dados Pessoais" />
//         <DadosPessoais
//           control={control}
//           socioIndex={socioIndex}
//           errors={errors}
//           watch={watch}
//           loadingCities={loadingCities[socioIndex]}
//           onSearchCities={(uf) => onSearchCities(uf, socioIndex)}
//           getCityOptions={() => getCityOptions(socioIndex)}
//         />

//         {/* Deficiências */}
//         <SectionTitle title="Deficiências" />
//         <Deficiencias control={control} socioIndex={socioIndex} />

//         {/* Dados Trabalhistas */}
//         <SectionTitle title="Dados Trabalhistas" />
//         <DadosTrabalhistas
//           control={control}
//           socioIndex={socioIndex}
//           errors={errors}
//           formatCurrency={formatCurrency}
//         />

//         {/* Condições de Trabalho */}
//         <SectionTitle title="Condições de Trabalho" />
//         <CondicoesTrabalho control={control} socioIndex={socioIndex} errors={errors} />

//         {/* Admissão */}
//         <SectionTitle title="Admissão" />
//         <Admissao control={control} socioIndex={socioIndex} errors={errors} />

//         {/* Dependentes */}
//         <SectionTitle title="Dependentes" />
//         <Dependentes
//           socioIndex={socioIndex}
//           dependentes={dependentes}
//           control={control}
//           formatCPF={formatCPF}
//           adicionarDependente={adicionarDependente}
//           removerDependente={removerDependente}
//         />
//       </CardContent>
//     </Card>
//   );
// }
