// import { Loader2, Save } from "lucide-react";
// import { Button } from "@/components/ui/button";

// interface SubmitButtonsProps {
//   isSubmitting: boolean;
//   onCancel: () => void;
//   onSubmit: () => void;
// }

// export function SubmitButtons({ isSubmitting, onCancel }: SubmitButtonsProps) {
//   return (
//     <div className="flex justify-end gap-4 pt-6 border-t">
//       <Button type="button" variant="outline" onClick={onCancel}>
//         Cancelar
//       </Button>
//       <Button type="submit" disabled={isSubmitting} className="gap-2">
//         {isSubmitting ? (
//           <>
//             <Loader2 className="h-4 w-4 animate-spin" />
//             Salvando...
//           </>
//         ) : (
//           <>
//             <Save className="h-4 w-4" />
//             Salvar Sócios
//           </>
//         )}
//       </Button>
//     </div>
//   );
// }
