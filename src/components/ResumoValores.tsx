import { formatarPreco, formatarTaxaEntrega } from "@/lib/formatadores";

type ResumoValoresProps = {
  subtotalCentavos: number;
  taxaEntregaCentavos: number;
  totalCentavos: number;
};

export function ResumoValores({
  subtotalCentavos,
  taxaEntregaCentavos,
  totalCentavos,
}: ResumoValoresProps) {
  return (
    <dl className="space-y-2">
      <div className="flex justify-between text-gray-600">
        <dt>Subtotal</dt>
        <dd>{formatarPreco(subtotalCentavos)}</dd>
      </div>
      <div className="flex justify-between text-gray-600">
        <dt>Taxa de entrega</dt>
        <dd>{formatarTaxaEntrega(taxaEntregaCentavos)}</dd>
      </div>
      <div className="flex justify-between border-t border-gray-100 pt-2 text-lg font-bold">
        <dt>Total</dt>
        <dd>{formatarPreco(totalCentavos)}</dd>
      </div>
    </dl>
  );
}
