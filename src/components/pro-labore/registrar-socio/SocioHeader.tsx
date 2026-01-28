// import { AlertCircle, Trash2 } from "lucide-react";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { CardHeader } from "@/components/ui/card";

// interface SocioHeaderProps {
//   socioIndex: number;
//   onRemove: () => void;
//   isFirstSocio: boolean;
//   canRemove: boolean;
// }

// export function SocioHeader({ socioIndex, onRemove, isFirstSocio, canRemove }: SocioHeaderProps) {
//   return (
//     <CardHeader className="bg-secondary/10">
//       <div className="flex items-center justify-between">
//         <div className="flex items-center gap-2">
//           <Badge variant="success">Sócio {socioIndex + 1}</Badge>
//           {isFirstSocio && (
//             <div className="rounded-lg border-amber-500 bg-amber-50 border p-3 flex items-start gap-2">
//               <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
//               <p className="text-amber-700 text-sm">
//                 Todos os dados para o Sócio 1 devem ser do diretor
//               </p>
//             </div>
//           )}
//         </div>
//         {canRemove && (
//           <Button variant="destructive" size="sm" onClick={onRemove}>
//             <Trash2 className="h-4 w-4" />
//             Remover
//           </Button>
//         )}
//       </div>
//     </CardHeader>
//   );
// }
